import { NextRequest, NextResponse } from "next/server";
import { uploadFileToCloudinary } from "@/app/lib/cloudinaryClient";
import { prisma } from "@/app/lib/prisma";
import { requireAdminSession } from "@/app/lib/requireAdmin";

type CourseLevel = "Beginner" | "Intermediate" | "Advanced";
type CourseStatus = "Draft" | "Published" | "Completed" | "Upcoming" | "Ongoing";

export async function POST(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();

    const thumbnail = formData.get("thumbnail") as File | null;
    const instructorImage = formData.get("instructorImage") as File | null;

    const title = String(formData.get("title") || "").trim();
    const category = String(formData.get("category") || "").trim() || null;
    const level = (String(formData.get("level") || "Beginner") as CourseLevel);
    const priceRaw = formData.get("price");
    const discountPriceRaw = formData.get("discountPrice");
    const price =
      priceRaw !== null && String(priceRaw).trim() !== ""
        ? Number(priceRaw)
        : null;
    const discountPrice =
      discountPriceRaw !== null && String(discountPriceRaw).trim() !== ""
        ? Number(discountPriceRaw)
        : null;

    if (!title) {
      return NextResponse.json(
        { message: "Course title is required" },
        { status: 400 }
      );
    }

    if (
      price !== null &&
      discountPrice !== null &&
      !Number.isNaN(price) &&
      !Number.isNaN(discountPrice) &&
      discountPrice > price
    ) {
      return NextResponse.json(
        { message: "Discount price cannot be greater than price" },
        { status: 400 }
      );
    }

    let thumbnailUrl: string | null = null;
    let instructorImageUrl: string | null = null;

    if (thumbnail && thumbnail.size > 0) {
      const uploadRes = await uploadFileToCloudinary(
        thumbnail,
        "courses/thumbnails"
      );
      thumbnailUrl = uploadRes.secure_url;
    }

    if (instructorImage && instructorImage.size > 0) {
      const uploadRes = await uploadFileToCloudinary(
        instructorImage,
        "courses/instructors"
      );
      instructorImageUrl = uploadRes.secure_url;
    }

    const course = await prisma.course.create({
      data: {
        title,
        category,
        level,
        price: price !== null && !Number.isNaN(price) ? price : null,
        discountPrice:
          discountPrice !== null && !Number.isNaN(discountPrice)
            ? discountPrice
            : null,
        duration: String(formData.get("duration") || "").trim() || null,
        language: String(formData.get("language") || "").trim() || null,
        shortDescription:
          String(formData.get("shortDescription") || "").trim() || null,
        description: String(formData.get("description") || "").trim() || null,
        learnings: String(formData.get("learnings") || "").trim() || null,
        requirements: String(formData.get("requirements") || "").trim() || null,
        syllabusLink: String(formData.get("syllabusLink") || "").trim() || null,
        previewVideoLink:
          String(formData.get("previewVideoLink") || "").trim() || null,
        resourceLink: String(formData.get("resourceLink") || "").trim() || null,
        thumbnailUrl,
        instructorImageUrl,
        instructorName:
          String(formData.get("instructorName") || "").trim() || null,
        instructorRole:
          String(formData.get("instructorRole") || "").trim() || null,
        instructorBio:
          String(formData.get("instructorBio") || "").trim() || null,
        instructorLinkedIn:
          String(formData.get("instructorLinkedIn") || "").trim() || null,
        instructorPortfolio:
          String(formData.get("instructorPortfolio") || "").trim() || null,
        status: (String(formData.get("status") || "Draft") as CourseStatus),
      },
    });

    return NextResponse.json(
      { message: "Course created successfully", data: course },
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
    const session = await requireAdminSession();
    const data = await prisma.course.findMany({
      where: session ? undefined : { status: { not: "Draft" } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(
      { message: "Courses Fetched", data },
      { status: 200 }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Something went wrong";
    return NextResponse.json({ message }, { status: 500 });
  }
}
