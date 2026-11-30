import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const data = await prisma.webinar.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
    });

    if (!data) {
      return NextResponse.json(
        { message: "Webinar not found", data: null },
        { status: 404 }
      );
    }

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
