import { NextRequest, NextResponse } from "next/server";
import { uploadFileToCloudinary } from "@/app/lib/cloudinaryClient";
import { prisma } from "@/app/lib/prisma";
import { slugifyWebinarTitle } from "@/app/lib/webinarSlug";
import { requireAdminSession } from "@/app/lib/requireAdmin";

export async function POST(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();

    const coverImage = formData.get("coverImage") as File | null;
    if (!coverImage || coverImage.size === 0) {
      return NextResponse.json(
        { message: "Cover image is required" },
        { status: 400 }
      );
    }

    const title = String(formData.get("title") || "").trim();
    if (!title) {
      return NextResponse.json(
        { message: "Webinar title is required" },
        { status: 400 }
      );
    }

    const uploadResult = await uploadFileToCloudinary(coverImage);
    const imageUrl = uploadResult.secure_url;

    const posterFile = formData.get("poster") as File | null;
    let posterUrl = imageUrl;
    if (posterFile && posterFile.size > 0) {
      const posterUpload = await uploadFileToCloudinary(posterFile);
      posterUrl = posterUpload.secure_url;
    }

    const slug = slugifyWebinarTitle(title);

    const data = await prisma.webinar.create({
      data: {
        slug,
        title,
        shortDescription:
          String(formData.get("shortDescription") || "").trim() || null,
        description: String(formData.get("description") || "").trim() || null,
        date: String(formData.get("date") || "").trim() || null,
        startTime: String(formData.get("startTime") || "").trim() || null,
        endTime: String(formData.get("endTime") || "").trim() || null,
        duration: String(formData.get("duration") || "").trim() || null,
        locationType:
          String(formData.get("locationType") || "").trim() || null,
        location: String(formData.get("location") || "").trim() || null,
        venue: String(formData.get("venue") || "").trim() || null,
        status: String(formData.get("status") || "Upcoming").trim(),
        agendaLink: String(formData.get("agendaLink") || "").trim() || null,
        registrationLink:
          String(formData.get("registrationLink") || "").trim() ||
          `/webinar/register/${slug}`,
        speakerName: String(formData.get("speakerName") || "").trim() || null,
        speakerRole: String(formData.get("speakerRole") || "").trim() || null,
        speakerLinkedIn:
          String(formData.get("speakerLinkedIn") || "").trim() || null,
        speakerPortfolio:
          String(formData.get("speakerPortfolio") || "").trim() || null,
        coverImage: imageUrl,
        poster: posterUrl,
        fees: String(formData.get("fees") || "").trim() || null,
      },
    });

    return NextResponse.json(
      { message: "Webinar created", data },
      { status: 201 }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Something went wrong";
    return NextResponse.json({ message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const data = await prisma.webinar.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(
      { message: "Webinar Fetched", data },
      { status: 200 }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Something went wrong";
    return NextResponse.json({ message }, { status: 500 });
  }
}
