import "server-only";

/**
 * Streams a chat answer as plain text from Groq (OpenAI-compatible API).
 * Set GROQ_API_KEY (optional GROQ_MODEL).
 */

export type ChatMsg = { role: "user" | "assistant"; content: string };

// GROQ_BASE_URL is optional (e.g. a proxy); the default is Groq itself.
const GROQ_URL = `${process.env.GROQ_BASE_URL || "https://api.groq.com/openai/v1"}/chat/completions`;

// Groq retires models over time; override with GROQ_MODEL (see console.groq.com/docs/models).
const DEFAULT_MODEL = "openai/gpt-oss-120b";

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

  const model = process.env.GROQ_MODEL || DEFAULT_MODEL;
  // gpt-oss models think before answering; keep that short so replies start fast.
  // Their reasoning arrives in a separate field, so only the answer is streamed.
  const reasoning = model.startsWith("openai/gpt-oss") ? { reasoning_effort: "low" } : {};

  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages: [{ role: "system", content: system }, ...messages],
      temperature: 0.4,
      max_completion_tokens: 1500,
      stream: true,
      ...reasoning,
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

  /** Enqueues the answer text in one SSE line; returns true if anything was sent. */
  const emit = (line: string, controller: ReadableStreamDefaultController<Uint8Array>): boolean => {
    const data = line.trim();
    if (!data.startsWith("data:")) return false;
    const payload = data.slice(5).trim();
    if (!payload || payload === "[DONE]") return false;
    try {
      const text = (JSON.parse(payload) as { choices?: { delta?: { content?: string } }[] })?.choices?.[0]?.delta
        ?.content;
      if (text) {
        controller.enqueue(encoder.encode(text));
        return true;
      }
    } catch {
      /* partial or keep-alive line */
    }
    return false;
  };

  return new ReadableStream<Uint8Array>({
    // Keep reading until some answer text goes out: chunks that only carry the model's
    // reasoning enqueue nothing, and a pull that enqueues nothing is never called again.
    async pull(controller) {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) {
          if (buffer) emit(buffer, controller);
          controller.close();
          return;
        }
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? "";
        let sent = false;
        for (const line of lines) sent = emit(line, controller) || sent;
        if (sent) return;
      }
    },
    cancel() {
      reader.cancel().catch(() => {});
    },
  });
}
