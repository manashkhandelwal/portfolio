"use client";

import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, CheckCircle2, Loader2, Mail, Send } from "lucide-react";
import Magnet from "./reactbits/Magnet";
import { GitHubIcon, LinkedInIcon } from "./icons";
import { profile } from "@/content/profile";

type State = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; message: string };

export function Contact() {
  const [state, setState] = useState<State>({ kind: "idle" });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Something went wrong. Please email me directly.");
      form.reset();
      setState({ kind: "sent" });
    } catch (err) {
      setState({ kind: "error", message: err instanceof Error ? err.message : "Something went wrong." });
    }
  }

  const input =
    "w-full rounded-2xl border border-line bg-bg px-4 py-3 text-sm outline-none transition-colors placeholder:text-faint focus:border-fg";

  return (
    <section id="contact" className="border-t border-line bg-fg py-24 text-bg sm:py-32">
      <div className="container-x grid grid-cols-1 gap-14 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="eyebrow mb-4 !text-bg/50">
            <span className="text-accent">05</span> / Contact
          </p>
          <h2 className="text-5xl font-semibold leading-[0.98] tracking-[-0.045em] sm:text-6xl">
            Let&apos;s build
            <span className="block font-serif font-normal italic tracking-[-0.02em] text-accent">something useful.</span>
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-bg/65">
            Hiring, collaborating, or just want to talk RAG, Cloudflare or legal-tech? Send a note. I read every one.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Magnet padding={30} magnetStrength={4}>
              <a href={`mailto:${profile.email}`} className="btn btn-primary">
                <Mail className="size-4" /> {profile.email}
              </a>
            </Magnet>
          </div>
          <div className="mt-8 flex gap-3">
            {[
              { href: profile.links.github, label: "GitHub", Icon: GitHubIcon },
              { href: profile.links.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
            ].map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-2 rounded-full border border-bg/15 px-4 py-2 text-sm text-bg/80 transition-colors hover:border-bg hover:text-bg"
              >
                <Icon className="size-4" /> {label}
                <ArrowUpRight className="size-3.5 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            ))}
          </div>
        </motion.div>

        {/* The form sits on the page colour so it reads as a card on the inverted band. */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-3xl bg-bg p-6 text-fg sm:p-8"
        >
          {state.kind === "sent" ? (
            <div className="flex h-full min-h-[360px] flex-col items-center justify-center text-center">
              <CheckCircle2 className="size-10 text-accent" />
              <p className="mt-4 text-2xl font-semibold tracking-tight">Message sent.</p>
              <p className="mt-2 text-muted">Thanks for reaching out. I&apos;ll get back to you soon.</p>
              <button type="button" onClick={() => setState({ kind: "idle" })} className="btn btn-ghost mt-6">
                Send another
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-muted">Name</span>
                  <input name="name" required maxLength={100} autoComplete="name" placeholder="Your name" className={input} />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-muted">Email</span>
                  <input
                    name="email"
                    type="email"
                    required
                    maxLength={200}
                    autoComplete="email"
                    placeholder="you@company.com"
                    className={input}
                  />
                </label>
              </div>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-muted">What&apos;s it about?</span>
                <input name="subject" maxLength={150} placeholder="Role, project, or just hello" className={input} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-muted">Message</span>
                <textarea
                  name="message"
                  required
                  minLength={10}
                  maxLength={5000}
                  rows={6}
                  placeholder="Tell me a little about it…"
                  className={`${input} resize-none`}
                />
              </label>
              {/* honeypot: real people never see or fill this */}
              <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
              {state.kind === "error" && (
                <p role="alert" className="rounded-xl bg-accent-soft px-4 py-3 text-sm text-accent">
                  {state.message}
                </p>
              )}
              <button type="submit" disabled={state.kind === "sending"} className="btn btn-primary w-full !py-3">
                {state.kind === "sending" ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> Sending…
                  </>
                ) : (
                  <>
                    Send message <Send className="size-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  );
}
