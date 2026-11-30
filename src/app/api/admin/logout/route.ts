import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME } from "@/app/lib/adminAuth";

export async function POST(req: NextRequest) {
  const isHttps =
    req.nextUrl.protocol === "https:" ||
    req.headers.get("x-forwarded-proto") === "https";

  const response = NextResponse.json(
    { message: "Signed out successfully." },
    { status: 200 }
  );

  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 0,
  });

  return response;
}
