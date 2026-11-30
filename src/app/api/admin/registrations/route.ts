import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/app/lib/prisma";
import {
  ADMIN_COOKIE_NAME,
  verifyAdminSessionToken,
} from "@/app/lib/adminAuth";
import { getAllWebinarTitles } from "@/app/lib/webinarSlug";

async function requireAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export async function GET(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const webinarTitle = (searchParams.get("webinarTitle") ?? "").trim();
    const search = (searchParams.get("search") ?? "").trim();

    const where: {
      webinarTitle?: string;
      OR?: Array<Record<string, { contains: string; mode: "insensitive" }>>;
    } = {};

    if (webinarTitle && webinarTitle !== "all") {
      where.webinarTitle = webinarTitle;
    }

    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
        { collegeOrCompany: { contains: search, mode: "insensitive" } },
        { city: { contains: search, mode: "insensitive" } },
        { webinarTitle: { contains: search, mode: "insensitive" } },
      ];
    }

    const [registrations, groupedByTitle, totalCount] = await Promise.all([
      prisma.webinarRegistration.findMany({
        where,
        orderBy: { createdAt: "desc" },
      }),
      prisma.webinarRegistration.groupBy({
        by: ["webinarTitle"],
        _count: { id: true },
      }),
      prisma.webinarRegistration.count(),
    ]);

    const countMap = new Map<string, number>();
    for (const row of groupedByTitle) {
      countMap.set(row.webinarTitle, row._count.id);
    }

    const staticTitles = getAllWebinarTitles();
    const allTitleSet = new Set<string>([...staticTitles, ...countMap.keys()]);

    const webinarOptions = Array.from(allTitleSet).map((title) => ({
      title,
      count: countMap.get(title) ?? 0,
    }));

    return NextResponse.json(
      {
        registrations,
        webinarOptions,
        totalCount,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to fetch registrations.";
    return NextResponse.json({ message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { message: "Registration id is required." },
        { status: 400 }
      );
    }

    await prisma.webinarRegistration.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Registration removed." },
      { status: 200 }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to delete registration.";
    return NextResponse.json({ message }, { status: 500 });
  }
}
