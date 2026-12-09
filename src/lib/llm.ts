import "server-only";

/**
 * Streams a chat answer as plain text from Groq (OpenAI-compatible API).
 * Set GROQ_API_KEY (optional GROQ_MODEL).
 */

export type ChatMsg = { role: "user" | "assistant"; content: string };

// GROQ_BASE_URL is optional (e.g. a proxy); the default is Groq itself.
const GROQ_URL = `${process.env.GROQ_BASE_URL || "https://api.groq.com/openai/v1"}/chat/completions`;

export function chatEnabled(): boolean {
  return Boolean(process.env.GROQ_API_KEY);
}

/** Returns a text stream, or null if the Groq call failed (already logged). */
export async function streamAnswer(
  system: string,
  messages: ChatMsg[],
  signal?: AbortSignal,
): Promise<ReadableStream<Uint8Array> | null> {
  if (!chatEnabled()) return null;

  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
      messages: [{ role: "system", content: system }, ...messages],
      temperature: 0.4,
      max_tokens: 800,
      stream: true,
    }),
    signal,
  }).catch((e: unknown) => {
    console.error("[chat] Groq request failed", e);
    return null;
  });
  if (!res?.ok || !res.body) {
    if (res) console.error("[chat] Groq error", res.status, (await res.text().catch(() => "")).slice(0, 500));
    return null;
  }

  // Groq streams Server-Sent Events: "data: {json}" lines, ending with "data: [DONE]".
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const reader = res.body.getReader();
  let buffer = "";

  const emit = (line: string, controller: ReadableStreamDefaultController<Uint8Array>) => {
    const data = line.trim();
    if (!data.startsWith("data:")) return;
    const payload = data.slice(5).trim();
    if (!payload || payload === "[DONE]") return;
    try {
      const text = (JSON.parse(payload) as { choices?: { delta?: { content?: string } }[] })?.choices?.[0]?.delta
        ?.content;
      if (text) controller.enqueue(encoder.encode(text));
    } catch {
      /* partial or keep-alive line */
    }
  };

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { done, value } = await reader.read();
      if (done) {
        if (buffer) emit(buffer, controller);
        controller.close();
        return;
      }
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";
      for (const line of lines) emit(line, controller);
    },
    cancel() {
      reader.cancel().catch(() => {});
    },
  });
}
