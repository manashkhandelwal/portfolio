import "server-only";
import nodemailer from "nodemailer";

export type ContactMessage = { name: string; email: string; subject: string; message: string };

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function render(m: ContactMessage) {
  const subject = `Portfolio: ${m.subject || "New message"} (from ${m.name})`;
  const text = `From: ${m.name} <${m.email}>\nSubject: ${m.subject || "-"}\n\n${m.message}`;
  const html = `<div style="font-family:system-ui,sans-serif;max-width:560px;color:#111">
  <p style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#d9541e;margin:0 0 12px">New message from your portfolio</p>
  <p style="margin:0 0 4px"><strong>${esc(m.name)}</strong> &lt;${esc(m.email)}&gt;</p>
  <p style="margin:0 0 16px;color:#555">${esc(m.subject || "No subject")}</p>
  <div style="white-space:pre-wrap;line-height:1.6;padding:16px;background:#f3eee3;border-radius:12px">${esc(m.message)}</div>
  <p style="font-size:12px;color:#888;margin-top:16px">Reply to this email to answer ${esc(m.name)} directly.</p>
</div>`;
  return { subject, text, html };
}

export type MailProvider = "brevo" | "smtp" | "none";

/** Brevo's HTTP API wins if a key is set; otherwise SMTP; otherwise nothing is configured. */
export function mailProvider(): MailProvider {
  if (process.env.BREVO_API_KEY) return "brevo";
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) return "smtp";
  return "none";
}

function addresses() {
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.MAIL_FROM_EMAIL;
  if (!to || !from) throw new Error("CONTACT_TO_EMAIL and MAIL_FROM_EMAIL must be set");
  return { to, from, fromName: process.env.MAIL_FROM_NAME || "Portfolio" };
}

let brevoSenderCache: string | null = null;

/** MAIL_FROM_EMAIL, or else the first active verified sender on the Brevo account. */
async function brevoFrom(headers: Record<string, string>): Promise<string | undefined> {
  if (process.env.MAIL_FROM_EMAIL) return process.env.MAIL_FROM_EMAIL;
  if (brevoSenderCache) return brevoSenderCache;
  const res = await fetch("https://api.brevo.com/v3/senders", { headers });
  const json = (await res.json().catch(() => ({}))) as { senders?: { email: string; active: boolean }[] };
  brevoSenderCache = json.senders?.find((s) => s.active)?.email ?? null;
  return brevoSenderCache ?? undefined;
}

async function sendViaBrevo(m: ContactMessage) {
  const headers = {
    "api-key": process.env.BREVO_API_KEY!,
    "Content-Type": "application/json",
    accept: "application/json",
  };
  const to = process.env.CONTACT_TO_EMAIL;
  const from = await brevoFrom(headers);
  if (!to || !from) throw new Error("CONTACT_TO_EMAIL and a verified Brevo sender (MAIL_FROM_EMAIL) are needed");
  const fromName = process.env.MAIL_FROM_NAME || "Portfolio";
  const { subject, text, html } = render(m);

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers,
    body: JSON.stringify({
      sender: { name: fromName, email: from },
      to: [{ email: to }],
      replyTo: { email: m.email, name: m.name },
      subject,
      textContent: text,
      htmlContent: html,
      tags: ["portfolio-contact"],
    }),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text().catch(() => "")}`);

  // Optional: keep everyone who writes in a Brevo contact list.
  const listId = Number(process.env.BREVO_LIST_ID);
  if (listId) {
    await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers,
      body: JSON.stringify({
        email: m.email,
        attributes: { FIRSTNAME: m.name.split(" ")[0], LASTNAME: m.name.split(" ").slice(1).join(" ") },
        listIds: [listId],
        updateEnabled: true,
      }),
    }).catch((e) => console.warn("[contact] Brevo list add failed", e));
  }
}

async function sendViaSmtp(m: ContactMessage) {
  const { to, from, fromName } = addresses();
  const { subject, text, html } = render(m);
  const port = Number(process.env.SMTP_PORT || 587);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transporter.sendMail({
    from: { name: fromName, address: from },
    to,
    replyTo: { name: m.name, address: m.email },
    subject,
    text,
    html,
  });
}

export async function sendContactMessage(m: ContactMessage) {
  const provider = mailProvider();
  if (provider === "brevo") return sendViaBrevo(m);
  if (provider === "smtp") return sendViaSmtp(m);
  throw new Error("No mail provider configured");
}
