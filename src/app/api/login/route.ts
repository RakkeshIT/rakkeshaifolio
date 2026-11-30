import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_EMAIL,
  createAdminSessionToken,
  validateAdminCredentials,
} from "@/app/lib/adminAuth";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and Password Missing" },
        { status: 400 }
      );
    }

    if (!validateAdminCredentials(String(email), String(password))) {
      return NextResponse.json(
        { message: "UnAuthorized! Invalid email or password." },
        { status: 401 }
      );
    }

    const token = await createAdminSessionToken(ADMIN_EMAIL);
    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";

    const response = NextResponse.json(
      {
        message: "Login SuccessFully",
        data: { email: ADMIN_EMAIL },
      },
      { status: 200 }
    );

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      {
        message: "Login Un-SuccessFully",
        error,
      },
      { status: 500 }
    );
  }
}
