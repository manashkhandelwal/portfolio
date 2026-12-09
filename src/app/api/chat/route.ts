import { buildSystemPrompt } from "@/lib/knowledge";
import { chatEnabled, streamAnswer, type ChatMsg } from "@/lib/llm";
import { clientIp, rateLimit } from "@/lib/rate-limit";

function isMsgArray(v: unknown): v is ChatMsg[] {
  return (
    Array.isArray(v) &&
    v.every(
      (m) =>
        m && typeof m === "object" &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string",
    )
  );
}

export async function POST(req: Request) {
  if (!chatEnabled()) {
    return Response.json(
      { error: "The AI assistant isn't switched on yet. Please use the contact form instead." },
      { status: 503 },
    );
  }

  const limit = rateLimit(`chat:${clientIp(req)}`, 20, 10 * 60_000);
  if (!limit.ok) {
    return Response.json(
      { error: `You're asking faster than I can think. Try again in ${limit.retryAfter}s.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  const body = (await req.json().catch(() => null)) as { messages?: unknown } | null;
  if (!body || !isMsgArray(body.messages) || body.messages.length === 0) {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  // Keep the last few turns and cap their size so a visitor can't run up the bill.
  const messages = body.messages
    .slice(-12)
    .filter((m) => m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1500) }));
  // Start the conversation at the first user turn (drops the widget greeting).
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const stream = await streamAnswer(buildSystemPrompt(), messages, req.signal);
  if (!stream) {
    return Response.json({ error: "The assistant is unavailable right now. Please try again shortly." }, { status: 502 });
  }

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
