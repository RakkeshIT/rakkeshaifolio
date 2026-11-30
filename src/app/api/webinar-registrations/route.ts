import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getWebinarBySlug, getWebinarSlug } from "@/app/lib/webinarSlug";
import { sendRegistrationConfirmationEmail } from "@/app/lib/webinarEmail";
import { checkRateLimit } from "@/app/lib/rateLimit";

function extractImageSrc(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "src" in value) {
    const src = (value as { src?: unknown }).src;
    return typeof src === "string" ? src : null;
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const rate = await checkRateLimit(req, {
      keyPrefix: "webinar-reg",
      limit: 15,
      windowMs: 10 * 60 * 1000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          message: `Too many requests. Please wait ${rate.retryAfterSeconds} seconds and try again.`,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rate.retryAfterSeconds),
          },
        }
      );
    }

    const body = await req.json();

    const webinarSlugInput = String(body.webinarSlug ?? "").trim();
    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const phone = String(body.phone ?? "").trim();
    const collegeOrCompany = String(body.collegeOrCompany ?? "").trim() || null;
    const roleOrYear = String(body.roleOrYear ?? "").trim() || null;
    const city = String(body.city ?? "").trim() || null;
    const questions = String(body.questions ?? "").trim() || null;

    if (!webinarSlugInput) {
      return NextResponse.json(
        { message: "Webinar selection is required." },
        { status: 400 }
      );
    }

    if (fullName.length < 2) {
      return NextResponse.json(
        { message: "Please enter your full name." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const digitsOnly = phone.replace(/\D/g, "");
    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      return NextResponse.json(
        { message: "Please enter a valid phone or WhatsApp number." },
        { status: 400 }
      );
    }

    // Resolve webinar authoritatively from Details.ts or DB
    const staticWebinar = getWebinarBySlug(webinarSlugInput);
    const webinarRecord = staticWebinar
      ? await prisma.webinar.upsert({
          where: { id: staticWebinar.id },
          update: {
            slug: getWebinarSlug(staticWebinar),
            title: staticWebinar.title,
            shortDescription: staticWebinar.short_description,
            description: staticWebinar.description,
            date: staticWebinar.date,
            startTime: staticWebinar.start_time,
            endTime: staticWebinar.end_time,
            duration: staticWebinar.duration,
            locationType: staticWebinar.location_type,
            location: staticWebinar.location,
            venue: staticWebinar.venue,
            status: staticWebinar.status,
            agendaLink: staticWebinar.agenda_link || null,
            registrationLink: `/webinar/register/${getWebinarSlug(staticWebinar)}`,
            speakerName: staticWebinar.speaker_name,
            speakerRole: staticWebinar.speaker_role,
            speakerLinkedIn: staticWebinar.speaker_linkedin,
            speakerPortfolio: staticWebinar.speaker_portfolio,
            coverImage: extractImageSrc(staticWebinar.cover_image),
            poster: extractImageSrc(staticWebinar.poster),
            fees:
              ("fees" in staticWebinar && staticWebinar.fees) ||
              ("webinar_cost" in staticWebinar && staticWebinar.webinar_cost) ||
              null,
          },
          create: {
            id: staticWebinar.id,
            slug: getWebinarSlug(staticWebinar),
            title: staticWebinar.title,
            shortDescription: staticWebinar.short_description,
            description: staticWebinar.description,
            date: staticWebinar.date,
            startTime: staticWebinar.start_time,
            endTime: staticWebinar.end_time,
            duration: staticWebinar.duration,
            locationType: staticWebinar.location_type,
            location: staticWebinar.location,
            venue: staticWebinar.venue,
            status: staticWebinar.status,
            agendaLink: staticWebinar.agenda_link || null,
            registrationLink: `/webinar/register/${getWebinarSlug(staticWebinar)}`,
            speakerName: staticWebinar.speaker_name,
            speakerRole: staticWebinar.speaker_role,
            speakerLinkedIn: staticWebinar.speaker_linkedin,
            speakerPortfolio: staticWebinar.speaker_portfolio,
            coverImage: extractImageSrc(staticWebinar.cover_image),
            poster: extractImageSrc(staticWebinar.poster),
            fees:
              ("fees" in staticWebinar && staticWebinar.fees) ||
              ("webinar_cost" in staticWebinar && staticWebinar.webinar_cost) ||
              null,
          },
        })
      : await prisma.webinar.findFirst({
          where: {
            OR: [{ slug: webinarSlugInput }, { id: webinarSlugInput }],
          },
        });

    if (!webinarRecord) {
      return NextResponse.json(
        { message: "Webinar not found." },
        { status: 404 }
      );
    }

    const resolvedSlug =
      webinarRecord.slug || getWebinarSlug({ title: webinarRecord.title });

    const existing = await prisma.webinarRegistration.findUnique({
      where: {
        webinarSlug_email: {
          webinarSlug: resolvedSlug,
          email,
        },
      },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        {
          message:
            "You are already registered for this webinar with this email address.",
        },
        { status: 409 }
      );
    }

    const registration = await prisma.webinarRegistration.create({
      data: {
        webinarId: webinarRecord.id,
        webinarTitle: webinarRecord.title,
        webinarSlug: resolvedSlug,
        fullName,
        email,
        phone,
        collegeOrCompany,
        roleOrYear,
        city,
        questions,
      },
      select: {
        id: true,
        webinarTitle: true,
        webinarSlug: true,
        fullName: true,
        email: true,
        createdAt: true,
      },
    });

    let emailSent = false;
    let emailStatus: "sent" | "skipped" | "failed" = "skipped";

    try {
      const result = await sendRegistrationConfirmationEmail({
        recipientName: fullName,
        recipientEmail: email,
        webinar: {
          title: webinarRecord.title,
          date: webinarRecord.date,
          startTime: webinarRecord.startTime,
          endTime: webinarRecord.endTime,
          duration: webinarRecord.duration,
          locationType: webinarRecord.locationType,
          location: webinarRecord.location,
          venue: webinarRecord.venue,
          speakerName: webinarRecord.speakerName,
          speakerRole: webinarRecord.speakerRole,
          speakerLinkedIn: webinarRecord.speakerLinkedIn,
          speakerPortfolio: webinarRecord.speakerPortfolio,
        },
      });
      emailSent = result.sent;
      emailStatus = result.sent ? "sent" : result.skipped ? "skipped" : "failed";
      if (!result.sent && result.error) {
        console.warn("[webinar-registration-email]", result.error);
      }
    } catch (mailErr) {
      emailStatus = "failed";
      console.error("[webinar-registration-email] unexpected error:", mailErr);
    }

    return NextResponse.json(
      {
        message: "Registration confirmed!",
        registration,
        emailSent,
        emailStatus,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code?: string }).code === "P2002"
    ) {
      return NextResponse.json(
        {
          message:
            "You are already registered for this webinar with this email address.",
        },
        { status: 409 }
      );
    }

    const message =
      error instanceof Error ? error.message : "Failed to submit registration.";
    return NextResponse.json({ message }, { status: 500 });
  }
}
