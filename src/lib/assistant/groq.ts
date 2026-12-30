import "server-only";

export type ChatMessage = { role: "user" | "assistant"; content: string };

const URL = "https://api.groq.com/openai/v1/chat/completions";
// Each model has its own daily limit, so the second one takes over when the first is used up.
const MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];

/** Asks Groq and returns the answer as a stream of plain text, or null if no model could answer. */
export async function streamAnswer(
  apiKey: string,
  system: string,
  messages: ChatMessage[],
  signal: AbortSignal,
): Promise<ReadableStream<Uint8Array> | null> {
  for (const model of MODELS) {
    const res = await fetch(URL, {
      method: "POST",
      signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        // The fixed text comes first, so that Groq can cache it
        messages: [{ role: "system", content: system }, ...messages],
        stream: true,
        temperature: 0.2,
        max_completion_tokens: 700,
        reasoning_effort: "low",
        include_reasoning: false,
      }),
    });
    if (res.ok && res.body) return res.body.pipeThrough(eventsToText());

    console.error(`Chat: ${model} answered with status ${res.status}`);
    await res.body?.cancel();
    if (res.status !== 429 && res.status < 500) return null;
  }
  return null;
}

/** Turns Groq's server-sent events into the text inside them. */
function eventsToText() {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let rest = "";

  return new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      const lines = (rest + decoder.decode(chunk, { stream: true })).split(
        "\n",
      );
      // The last line may be cut off in the middle
      rest = lines.pop() ?? "";
      for (const line of lines) {
        const data = line.startsWith("data:") ? line.slice(5).trim() : "";
        if (!data || data === "[DONE]") continue;
        const event = JSON.parse(data);
        if (event.error) throw new Error("Groq stopped in the middle");
        const text = event.choices?.[0]?.delta?.content;
        if (text) controller.enqueue(encoder.encode(text));
      }
    },
  });
}
