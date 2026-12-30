export type ChatMessage = { role: "user" | "assistant"; content: string };

export const GREETING =
  "Hi! I'm Rakkesh's AI assistant. Ask me about projects, skills, experience or mentoring.";

export const SUGGESTIONS = [
  "What projects has Rakkesh built?",
  "What is the tech stack?",
  "How much experience does Rakkesh have?",
  "How can I hire Rakkesh?",
];

const FAILED = "Something went wrong.";

/** Sends the chat to /api/chat and calls `onText` with the answer so far, as it arrives. */
export async function askAssistant(
  messages: ChatMessage[],
  onText: (text: string) => void,
  signal: AbortSignal,
): Promise<void> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
    signal,
  });
  if (!res.ok || !res.body) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.message ?? FAILED);
  }

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    text += value;
    onText(text);
  }
  if (!text.trim()) throw new Error(FAILED);
}
