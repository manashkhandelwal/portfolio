import { mailProvider, sendContactMessage } from "@/lib/mail";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  const limit = rateLimit(`contact:${clientIp(req)}`, 5, 60 * 60_000);
  if (!limit.ok) {
    return Response.json({ error: "Too many messages. Please try again later or email me directly." }, { status: 429 });
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const str = (k: string) => (typeof body?.[k] === "string" ? (body[k] as string).trim() : "");
  const name = str("name").slice(0, 100);
  const email = str("email").slice(0, 200);
  const subject = str("subject").slice(0, 150);
  const message = str("message").slice(0, 5000);

  // Honeypot filled: pretend success so bots don't retry.
  if (str("company")) return Response.json({ ok: true });

  if (!name || !EMAIL_RE.test(email) || message.length < 10) {
    return Response.json({ error: "Please add your name, a valid email and a message of at least 10 characters." }, { status: 400 });
  }

  if (mailProvider() === "none") {
    console.warn("[contact] No mail provider configured. Message not sent:", { name, email, subject });
    return Response.json(
      { error: "The contact form isn't connected yet. Please email me directly for now." },
      { status: 503 },
    );
  }

  try {
    await sendContactMessage({ name, email, subject, message });
    return Response.json({ ok: true });
  } catch (e) {
    console.error("[contact] send failed", e);
    return Response.json({ error: "Couldn't send right now. Please email me directly." }, { status: 502 });
  }
}
