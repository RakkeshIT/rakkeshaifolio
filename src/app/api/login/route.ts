import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getConfiguredAdminEmail,
  isAdminAuthConfigured,
  validateAdminCredentials,
} from "@/app/lib/adminAuth";
import { checkRateLimit } from "@/app/lib/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const rate = await checkRateLimit(req, {
      keyPrefix: "admin-login",
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          message: `Too many login attempts. Try again in ${rate.retryAfterSeconds} seconds.`,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rate.retryAfterSeconds),
          },
        }
      );
    }

    if (!isAdminAuthConfigured()) {
      return NextResponse.json(
        { message: "Admin authentication is not configured." },
        { status: 503 }
      );
    }

    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required." },
        { status: 400 }
      );
    }

    const isValid = await validateAdminCredentials(
      String(email),
      String(password)
    );
    if (!isValid) {
      return NextResponse.json(
        { message: "Unauthorized: Invalid email or password." },
        { status: 401 }
      );
    }

    const adminEmail = getConfiguredAdminEmail()!;
    const token = await createAdminSessionToken(adminEmail);
    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";

    const response = NextResponse.json(
      {
        message: "Signed in successfully.",
        data: { email: adminEmail },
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
  } catch {
    return NextResponse.json(
      { message: "Authentication failed." },
      { status: 500 }
    );
  }
}
