import { NextRequest, NextResponse } from "next/server";
import { isValidEmail } from "@/lib/errorHandler";
import { checkRateLimit } from "@/lib/rateLimit";
import { sendContactMessage } from "@/lib/webinarEmail";

const MIN_MESSAGE = 10;
const MAX_MESSAGE = 5000;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const message = typeof body?.message === "string" ? body.message.trim() : "";

  if (email.length > 254 || !isValidEmail(email)) {
    return NextResponse.json(
      { message: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  if (message.length < MIN_MESSAGE || message.length > MAX_MESSAGE) {
    return NextResponse.json(
      {
        message: `Your message must be ${MIN_MESSAGE} to ${MAX_MESSAGE} characters long.`,
      },
      { status: 400 },
    );
  }

  const rate = await checkRateLimit(req, {
    keyPrefix: "contact",
    limit: 5,
    windowMs: 60 * 60 * 1000,
  });
  if (!rate.allowed) {
    const minutes = Math.ceil(rate.retryAfterSeconds / 60);
    return NextResponse.json(
      {
        message: `You have sent several messages. Please try again in ${minutes} min.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      },
    );
  }

  try {
    const result = await sendContactMessage({ email, message });
    if (result.sent) return NextResponse.json({ message: "Message sent." });
    console.error("Contact:", result.error);
  } catch (error) {
    console.error("Contact:", error instanceof Error ? error.message : error);
  }
  return NextResponse.json(
    {
      message:
        "Your message could not be sent. Please use the email or phone link instead.",
    },
    { status: 502 },
  );
}
