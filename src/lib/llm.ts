import "server-only";

/**
 * Streams a chat answer as plain text from Gemini (preferred) or Groq (fallback).
 * Gemini: set GEMINI_API_KEY (optional GEMINI_MODEL). Groq: set GROQ_API_KEY (optional GROQ_MODEL).
 */

export type ChatMsg = { role: "user" | "assistant"; content: string };
export type Provider = "gemini" | "groq" | "none";

export function llmProvider(): Provider {
  if (process.env.GEMINI_API_KEY) return "gemini";
  if (process.env.GROQ_API_KEY) return "groq";
  return "none";
}

type Upstream = { url: string; init: RequestInit; pick: (json: unknown) => string | undefined };

function geminiRequest(system: string, messages: ChatMsg[]): Upstream {
  const base = process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta";
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  return {
    url: `${base}/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`,
    init: {
      method: "POST",
      headers: { "x-goog-api-key": process.env.GEMINI_API_KEY!, "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
        generationConfig: { temperature: 0.4, maxOutputTokens: 800 },
      }),
    },
    pick: (json) => {
      const parts = (json as { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[] })
        ?.candidates?.[0]?.content?.parts;
      return parts?.filter((p) => !p.thought).map((p) => p.text ?? "").join("");
    },
  };
}

function groqRequest(system: string, messages: ChatMsg[]): Upstream {
  const base = process.env.GROQ_BASE_URL || "https://api.groq.com/openai/v1";
  return {
    url: `${base}/chat/completions`,
    init: {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
        messages: [{ role: "system", content: system }, ...messages],
        temperature: 0.4,
        max_tokens: 800,
        stream: true,
      }),
    },
    pick: (json) => (json as { choices?: { delta?: { content?: string } }[] })?.choices?.[0]?.delta?.content,
  };
}

/** Returns a text stream, or null if the provider call failed (already logged). */
export async function streamAnswer(
  system: string,
  messages: ChatMsg[],
  signal?: AbortSignal,
): Promise<ReadableStream<Uint8Array> | null> {
  const provider = llmProvider();
  if (provider === "none") return null;
  const up = provider === "gemini" ? geminiRequest(system, messages) : groqRequest(system, messages);

  const res = await fetch(up.url, { ...up.init, signal }).catch((e: unknown) => {
    console.error(`[chat] ${provider} request failed`, e);
    return null;
  });
  if (!res?.ok || !res.body) {
    if (res) console.error(`[chat] ${provider} error`, res.status, (await res.text().catch(() => "")).slice(0, 500));
    return null;
  }

  // Both providers stream Server-Sent Events: "data: {json}" lines.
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
      const text = up.pick(JSON.parse(payload));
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
