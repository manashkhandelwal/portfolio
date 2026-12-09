# Manash Khandelwal: portfolio

Next.js 16 (App Router, Turbopack) · Tailwind CSS v4 · Motion · React Bits · Gemini (AI chat) · Brevo / SMTP (contact form)

## Run it

```bash
npm install
cp .env.example .env.local   # then fill in the keys (optional for local dev)
npm run dev                  # http://localhost:3000
```

Checks: `npx tsc --noEmit && npm run lint && npm run build`

## Where things are

| What | File |
|---|---|
| **All content** (projects, experience, skills, stats, repo links). Edit here. | `src/content/profile.ts` |
| Extra facts only the AI chat knows, plus its rules | `src/lib/knowledge.ts` (`EXTRA_NOTES`) |
| Colours, fonts, light/dark tokens | `src/app/globals.css`, `src/app/layout.tsx` |
| Sections | `src/components/hero.tsx`, `sections.tsx`, `contact.tsx` |
| Project illustrations (pure HTML/CSS, no images) | `src/components/project-visuals.tsx` |
| AI chat widget / API / model providers | `src/components/chat/chat-widget.tsx`, `src/app/api/chat/route.ts`, `src/lib/llm.ts` |
| Contact API + email | `src/app/api/contact/route.ts`, `src/lib/mail.ts` |
| Theme (System default, Light, Dark) | `src/lib/theme.ts`, `src/components/theme-toggle.tsx` |
| React Bits components (vendored, unmodified) | `src/components/reactbits/` |
| Résumé download | `public/Manash_Khandelwal_Resume.pdf` |

## Design

- Palette: Cream `#F3EEE3`, Ink Black `#111111`, Burnt Orange `#D9541E` for buttons and accents. Dark mode inverts cream and ink.
- Type: **Inter Tight** for headlines/UI, **Instrument Serif italic** for accent words, **JetBrains Mono** for labels.
- Theme: an inline script in `<head>` applies the saved choice before first paint (no flash). "System" follows the OS live.

## Environment variables

All optional. Without them the site still works; the chat and form show a friendly "not connected yet" message.

| Variable | For |
|---|---|
| `GEMINI_API_KEY` | AI chat (from [Google AI Studio](https://aistudio.google.com/apikey)). Optional `GEMINI_MODEL`, default `gemini-2.5-flash`. |
| `GROQ_API_KEY` | Optional fallback for the chat, used only when no Gemini key is set. |
| `CONTACT_TO_EMAIL`, `MAIL_FROM_EMAIL`, `MAIL_FROM_NAME` | Where contact messages go and who they're sent from. |
| `BREVO_API_KEY` (+ optional `BREVO_LIST_ID`) | Contact form email via Brevo's API (`MAIL_FROM_EMAIL` must be a verified Brevo sender). |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Contact form email via SMTP, used when there's no Brevo key. |
| `NEXT_PUBLIC_SITE_URL` | The live URL, for SEO/OpenGraph (e.g. `https://your-site.vercel.app`). |

The chat answers only from `profile.ts` + `knowledge.ts`, streams its reply, and allows 20 questions per 10 minutes per IP.
The contact form allows 5 messages per hour per IP and has a honeypot field against bots.

## Deploy on Vercel

1. Vercel → **Add New → Project** → import `manashkhandelwal/portfolio`. Framework: Next.js (auto-detected); no build settings to change.
2. **Settings → Environment Variables**: add `GEMINI_API_KEY`, `NEXT_PUBLIC_SITE_URL`, and the contact-form variables above.
3. Deploy. After changing a variable, redeploy so it takes effect.

The in-memory rate limiter is per server instance; for heavy traffic, swap it for Upstash Redis.

## Credits

Animated components from [React Bits](https://reactbits.dev) (MIT + Commons Clause).
