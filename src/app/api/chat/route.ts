import { NextRequest, NextResponse } from "next/server";
import { streamAnswer, type ChatMessage } from "@/lib/assistant/groq";
import { systemPrompt } from "@/lib/assistant/knowledge";
import { checkRateLimit } from "@/lib/rateLimit";

export const maxDuration = 30;

const MAX_QUESTION = 500;
const MAX_ANSWER = 3000;
const MAX_HISTORY = 7; // the question and the three before it, with their answers

const fail = (message: string, status: number, headers?: HeadersInit) =>
  NextResponse.json({ message }, { status, headers });

function readMessages(body: unknown): ChatMessage[] | null {
  const list = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(list)) return null;

  const messages: ChatMessage[] = [];
  for (const item of list.slice(-MAX_HISTORY)) {
    const role = item?.role;
    const content =
      typeof item?.content === "string" ? item.content.trim() : "";
    if ((role !== "user" && role !== "assistant") || !content) return null;
    if (role === "user" && content.length > MAX_QUESTION) return null;
    messages.push({ role, content: content.slice(0, MAX_ANSWER) });
  }
  return messages.at(-1)?.role === "user" ? messages : null;
}

export async function POST(req: NextRequest) {
  const messages = readMessages(await req.json().catch(() => null));
  if (!messages) {
    return fail(
      `Please send a question of up to ${MAX_QUESTION} characters.`,
      400,
    );
  }

  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    console.error("Chat: GROQ_API_KEY is not set");
    return fail("The assistant is not available right now.", 503);
  }

  const rate = await checkRateLimit(req, {
    keyPrefix: "chat",
    limit: 20,
    windowMs: 60 * 60 * 1000,
  });
  if (!rate.allowed) {
    const minutes = Math.ceil(rate.retryAfterSeconds / 60);
    return fail(
      `You have asked a lot of questions. Please try again in ${minutes} min.`,
      429,
      { "Retry-After": String(rate.retryAfterSeconds) },
    );
  }

  try {
    const signal = AbortSignal.any([req.signal, AbortSignal.timeout(28_000)]);
    const answer = await streamAnswer(apiKey, systemPrompt(), messages, signal);
    if (!answer) return fail("The assistant is busy right now.", 503);
    return new Response(answer, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (error) {
    console.error("Chat:", error instanceof Error ? error.name : "failed");
    return fail("The assistant could not be reached.", 502);
  }
}
