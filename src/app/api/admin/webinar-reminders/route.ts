import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/app/lib/prisma";
import {
  ADMIN_COOKIE_NAME,
  verifyAdminSessionToken,
} from "@/app/lib/adminAuth";
import { getWebinarBySlug, slugifyWebinarTitle } from "@/app/lib/webinarSlug";
import {
  buildWebinarReminderEmail,
  getEmailConfigStatus,
  sendWebinarReminderEmail,
  type WebinarEmailDetails,
} from "@/app/lib/webinarEmail";

async function requireAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

async function resolveWebinarDetails(
  webinarTitle: string
): Promise<WebinarEmailDetails> {
  const dbWebinar = await prisma.webinar.findFirst({
    where: { title: webinarTitle },
  });

  if (dbWebinar) {
    return {
      title: dbWebinar.title,
      date: dbWebinar.date,
      startTime: dbWebinar.startTime,
      endTime: dbWebinar.endTime,
      duration: dbWebinar.duration,
      locationType: dbWebinar.locationType,
      location: dbWebinar.location,
      venue: dbWebinar.venue,
      speakerName: dbWebinar.speakerName,
      speakerRole: dbWebinar.speakerRole,
      speakerLinkedIn: dbWebinar.speakerLinkedIn,
      speakerPortfolio: dbWebinar.speakerPortfolio,
    };
  }

  const staticMatch = getWebinarBySlug(slugifyWebinarTitle(webinarTitle));
  if (staticMatch) {
    return {
      title: staticMatch.title,
      date: staticMatch.date,
      startTime: staticMatch.start_time,
      endTime: staticMatch.end_time,
      duration: staticMatch.duration,
      locationType: staticMatch.location_type,
      location: staticMatch.location,
      venue: staticMatch.venue,
      speakerName: staticMatch.speaker_name,
      speakerRole: staticMatch.speaker_role,
      speakerLinkedIn: staticMatch.speaker_linkedin,
      speakerPortfolio: staticMatch.speaker_portfolio,
    };
  }

  return { title: webinarTitle };
}

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json(
    {
      config: getEmailConfigStatus(),
    },
    { status: 200 }
  );
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      webinarTitle?: unknown;
      meetLink?: unknown;
      groupLink?: unknown;
      subject?: unknown;
      customMessage?: unknown;
      preview?: unknown;
    };

    const webinarTitle = String(body.webinarTitle ?? "").trim();
    const meetLink = String(body.meetLink ?? "").trim();
    const groupLink = String(body.groupLink ?? "").trim();
    const subject = String(body.subject ?? "").trim();
    const customMessage = String(body.customMessage ?? "").trim();
    const preview = Boolean(body.preview);

    if (!webinarTitle || webinarTitle === "all") {
      return NextResponse.json(
        { message: "Please select a specific webinar." },
        { status: 400 }
      );
    }

    if (!meetLink || !isValidHttpUrl(meetLink)) {
      return NextResponse.json(
        {
          message:
            "Please enter a valid Google Meet link (must start with https:// or http://).",
        },
        { status: 400 }
      );
    }

    if (groupLink && !isValidHttpUrl(groupLink)) {
      return NextResponse.json(
        {
          message:
            "Group link must be a valid URL starting with https:// or http://.",
        },
        { status: 400 }
      );
    }

    const [webinar, registrations] = await Promise.all([
      resolveWebinarDetails(webinarTitle),
      prisma.webinarRegistration.findMany({
        where: { webinarTitle },
        select: {
          id: true,
          fullName: true,
          email: true,
        },
        orderBy: { createdAt: "asc" },
      }),
    ]);

    if (preview) {
      const sampleName = registrations[0]?.fullName || "Registered Student";
      const rendered = buildWebinarReminderEmail({
        recipientName: sampleName,
        webinar,
        meetLink,
        groupLink: groupLink || undefined,
        subject: subject || undefined,
        customMessage: customMessage || undefined,
      });

      return NextResponse.json(
        {
          previewHtml: rendered.html,
          subject: rendered.subject,
          recipientCount: registrations.length,
        },
        { status: 200 }
      );
    }

    if (registrations.length === 0) {
      return NextResponse.json(
        {
          message:
            "No students are registered for this webinar yet.",
        },
        { status: 400 }
      );
    }

    const config = getEmailConfigStatus();
    if (!config.configured) {
      return NextResponse.json(
        {
          message:
            "Email service is not configured yet. Add SMTP_USER & SMTP_PASS (or RESEND_API_KEY) in your .env file to send emails.",
        },
        { status: 400 }
      );
    }

    const BATCH_SIZE = 5;
    let sentCount = 0;
    const failures: Array<{ email: string; error: string }> = [];

    for (let i = 0; i < registrations.length; i += BATCH_SIZE) {
      const batch = registrations.slice(i, i + BATCH_SIZE);
      const results = await Promise.all(
        batch.map(async (student) => {
          try {
            const res = await sendWebinarReminderEmail({
              recipientName: student.fullName,
              recipientEmail: student.email,
              webinar,
              meetLink,
              groupLink: groupLink || undefined,
              subject: subject || undefined,
              customMessage: customMessage || undefined,
            });
            return { email: student.email, res };
          } catch (err) {
            return {
              email: student.email,
              res: {
                sent: false,
                provider: config.provider,
                error:
                  err instanceof Error ? err.message : "Unknown email error",
              },
            };
          }
        })
      );

      for (const item of results) {
        if (item.res.sent) {
          sentCount += 1;
        } else {
          failures.push({
            email: item.email,
            error: item.res.error || "Failed to send",
          });
        }
      }
    }

    if (sentCount === 0 && failures.length > 0) {
      return NextResponse.json(
        {
          message: `Failed to send reminder emails: ${failures[0].error}`,
          sentCount,
          failedCount: failures.length,
          totalRecipients: registrations.length,
          failures,
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        message:
          failures.length === 0
            ? `Formal reminder sent to all ${sentCount} registered student(s).`
            : `Reminder sent to ${sentCount} student(s); ${failures.length} failed.`,
        sentCount,
        failedCount: failures.length,
        totalRecipients: registrations.length,
        failures,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to process reminder emails.";
    return NextResponse.json({ message }, { status: 500 });
  }
}
