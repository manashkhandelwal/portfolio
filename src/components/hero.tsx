"use client";

import { motion } from "motion/react";
import { ArrowDownRight, ArrowUpRight, Check, FileText, Loader2, Sparkles } from "lucide-react";
import BlurText from "./reactbits/BlurText";
import Magnet from "./reactbits/Magnet";
import { GitHubIcon, LinkedInIcon } from "./icons";
import { openChat } from "./chat/chat-events";
import { profile } from "@/content/profile";

const LOG = [
  { text: "Answered a consumer-law question with citations", tag: "Vidhi AI", time: "2:14 AM", done: true },
  { text: "Turned 1,513 scanned forms into district Excel sheets", tag: "OCR", time: "3:40 AM", done: true },
  { text: "Cut the main bundle from 3,636 kB to 459 kB", tag: "BookMyCA", time: "4:55 AM", done: true },
  { text: "Planning tomorrow's sangeet outfits", tag: "Kya Pehno?", time: "", done: false },
];

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-32 pb-20 sm:pt-40 lg:pb-28">
      {/* soft warm glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-[-10%] size-[620px] rounded-full bg-accent/15 blur-[120px]"
      />
      <div className="container-x relative grid grid-cols-1 items-center gap-14 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <motion.a
            href="#work"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
            className="group mb-8 inline-flex items-center gap-2 rounded-full border border-line bg-bg-elev/70 py-1 pl-1 pr-3 text-xs text-muted backdrop-blur transition-colors hover:border-line-strong"
          >
            <span className="rounded-full bg-fg px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-bg">
              Now
            </span>
            Building BookMyLawyer, legal help for India
            <ArrowUpRight className="size-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </motion.a>

          <h1 className="text-[clamp(2.6rem,6.4vw,5.2rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
            <BlurText text="The engineer who" animateBy="words" delay={90} trigger="load" className="block" />
            <span className="block">
              <BlurText text="ships while" animateBy="words" delay={90} trigger="load" className="inline" />{" "}
              <motion.span
                initial={{ opacity: 0, filter: "blur(10px)", y: 12 }}
                animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                transition={{ delay: 0.55, duration: 0.9, ease }}
                className="relative inline-block font-serif font-normal italic tracking-[-0.02em]"
              >
                you sleep.
                <motion.svg
                  viewBox="0 0 220 14"
                  className="absolute -bottom-1 left-0 h-3 w-[62%] text-accent"
                  aria-hidden
                >
                  <motion.path
                    d="M2 9 C 50 3, 120 3, 218 7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: 1.2, duration: 0.8, ease }}
                  />
                </motion.svg>
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.7, ease }}
            className="mt-7 max-w-xl text-lg leading-relaxed text-muted"
          >
            I&apos;m <span className="font-medium text-fg">{profile.name}</span>, a full-stack engineer and the founder of
            BookMyLawyer. I build production systems end to end: RAG assistants, real-time chat, OCR pipelines and
            the fast web apps around them.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, duration: 0.7, ease }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <Magnet padding={40} magnetStrength={4}>
              <a href="#work" className="btn btn-primary">
                See my work <ArrowDownRight className="size-4" />
              </a>
            </Magnet>
            <button type="button" onClick={() => openChat()} className="btn btn-ghost">
              <Sparkles className="size-4" /> Ask my AI about me
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.8 }}
            className="mt-10 flex flex-wrap items-center gap-5 text-sm text-muted"
          >
            <a href={profile.links.github} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-fg">
              <GitHubIcon className="size-4" /> GitHub
            </a>
            <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-fg">
              <LinkedInIcon className="size-4" /> LinkedIn
            </a>
            <a href={profile.links.resume} target="_blank" className="flex items-center gap-2 hover:text-fg">
              <FileText className="size-4" /> Résumé
            </a>
          </motion.div>
        </div>

        {/* "While you slept" card, a nod to the reference design */}
        <motion.div
          initial={{ opacity: 0, y: 24, rotate: 1.5 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ delay: 0.4, duration: 1, ease }}
          className="relative mx-auto w-full max-w-md"
        >
          <div className="absolute -inset-3 -z-10 rounded-[2rem] border border-dashed border-line-strong" aria-hidden />
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <div className="flex items-center gap-2 text-sm font-medium">
                <span className="pulse-dot size-2 rounded-full bg-accent" />
                While you slept
              </div>
              <span className="font-mono text-[11px] text-faint">Today, 6:02 AM</span>
            </div>
            <ul className="divide-y divide-line">
              {LOG.map((item, i) => (
                <motion.li
                  key={item.text}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 + i * 0.15, duration: 0.6, ease }}
                  className="flex items-start gap-3 px-5 py-3.5"
                >
                  <span
                    className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${
                      item.done ? "bg-fg text-bg" : "border border-line-strong text-muted"
                    }`}
                  >
                    {item.done ? <Check className="size-3" strokeWidth={3} /> : <Loader2 className="size-3 animate-spin" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-snug">{item.text}</p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-faint">{item.tag}</p>
                  </div>
                  <span className={`shrink-0 font-mono text-[11px] ${item.done ? "text-faint" : "text-accent"}`}>
                    {item.done ? item.time : "In progress"}
                  </span>
                </motion.li>
              ))}
            </ul>
            <div className="flex items-center justify-between bg-fg/[0.03] px-5 py-3">
              <span className="text-xs text-muted">Shipping log</span>
              <a href={profile.links.github} target="_blank" rel="noreferrer" className="font-mono text-xs text-muted hover:text-fg">
                450+ commits this year
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
