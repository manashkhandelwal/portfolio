"use client";

import { motion } from "motion/react";
import { ArrowUpRight, Lock, Plus } from "lucide-react";
import { useState, type ReactNode } from "react";
import CountUp from "./reactbits/CountUp";
import ScrollVelocity from "./reactbits/ScrollVelocity";
import SpotlightCard from "./reactbits/SpotlightCard";
import { GitHubIcon } from "./icons";
import { LawyerVisual, OlympiadVisual, PehnoVisual } from "./project-visuals";
import { openChat } from "./chat/chat-events";
import {
  achievements, education, experience, featured, marquee, profile, projects, skills, stats,
} from "@/content/profile";

const ease = [0.22, 1, 0.36, 1] as const;

function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.8, delay, ease }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function SectionHeading({ index, eyebrow, title, accent, children }: {
  index: string; eyebrow: string; title: string; accent: string; children?: ReactNode;
}) {
  return (
    <Reveal className="mb-12 grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
      <div>
        <p className="eyebrow mb-4">
          <span className="text-accent">{index}</span> / {eyebrow}
        </p>
        <h2 className="max-w-3xl text-4xl font-semibold leading-[1.02] tracking-[-0.04em] sm:text-5xl">
          {title} <span className="font-serif font-normal italic tracking-[-0.02em]">{accent}</span>
        </h2>
      </div>
      {children}
    </Reveal>
  );
}

/* ---------------- Stats + marquee ---------------- */
export function Stats() {
  return (
    <section aria-label="Highlights" className="border-y border-line">
      <div className="container-x grid grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={`py-8 sm:py-10 ${i % 2 === 1 ? "pl-5 sm:pl-8" : "pr-5 sm:pr-8"} ${
              i > 0 ? "lg:border-l lg:border-line lg:pl-8" : ""
            } ${i % 2 === 1 ? "border-l border-line" : ""} ${i < 2 ? "border-b border-line lg:border-b-0" : ""}`}
          >
            <p className="text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
              {s.prefix}
              <CountUp to={s.value} separator="," duration={2.2} />
              <span className="text-accent">{s.suffix}</span>
            </p>
            <p className="mt-2 max-w-[22ch] text-sm leading-snug text-muted">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="border-t border-line py-5 text-faint">
        <ScrollVelocity
          texts={[marquee.join("  ·  ") + "  ·  "]}
          velocity={40}
          numCopies={4}
          fadeEdges
          className="px-2 font-mono text-sm uppercase tracking-[0.2em]"
        />
      </div>
    </section>
  );
}

/* ---------------- Featured work ---------------- */
const VISUALS = { bookmylawyer: LawyerVisual, pehno: PehnoVisual, olympiad: OlympiadVisual };

export function Work() {
  return (
    <section id="work" className="py-24 sm:py-32">
      <div className="container-x">
        <SectionHeading index="01" eyebrow="Selected work" title="Three things I'm" accent="proud of.">
          <p className="max-w-xs text-sm text-muted">
            A startup, a side project and a freelance job, each designed, built and shipped end to end.
          </p>
        </SectionHeading>

        <div className="space-y-6">
          {featured.map((p, i) => {
            const Visual = VISUALS[p.slug];
            return (
              <Reveal key={p.slug}>
                <article className="card group grid grid-cols-1 overflow-hidden lg:grid-cols-2">
                  <div className={`flex flex-col p-6 sm:p-10 ${i % 2 === 1 ? "lg:order-2" : ""}`}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-accent px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-accent-fg">
                        {p.kicker}
                      </span>
                      <span className="chip">{p.status}</span>
                      <span className="ml-auto font-mono text-xs text-faint">{p.period}</span>
                    </div>
                    <h3 className="mt-6 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
                      {p.title}
                      <span className="block font-serif text-2xl font-normal italic tracking-[-0.01em] text-muted sm:text-3xl">
                        {p.tagline}
                      </span>
                    </h3>
                    <p className="mt-5 leading-relaxed text-muted">{p.description}</p>
                    <ul className="mt-6 space-y-2.5">
                      {p.highlights.map((h) => (
                        <li key={h} className="flex gap-3 text-sm leading-relaxed">
                          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                          {h}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-7 flex flex-wrap gap-1.5">
                      {p.stack.map((t) => (
                        <span key={t} className="chip">{t}</span>
                      ))}
                    </div>
                    <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-line pt-6 text-sm">
                      <span className="text-faint">{p.role}</span>
                      {p.repo && (
                        <a
                          href={p.repo}
                          target="_blank"
                          rel="noreferrer"
                          title={p.repoPrivate ? "Private repository. Access on request." : "View the code on GitHub"}
                          className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-xs text-muted transition-colors hover:border-fg hover:text-fg"
                        >
                          <GitHubIcon className="size-3.5" /> Code
                          {p.repoPrivate && (
                            <span className="inline-flex items-center gap-1 text-faint">
                              <Lock className="size-3" /> private
                            </span>
                          )}
                        </a>
                      )}
                      {p.live && (
                        <a
                          href={p.live}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-fg px-3 py-1 text-xs text-bg transition-colors hover:bg-accent"
                        >
                          Live <ArrowUpRight className="size-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => openChat(`Tell me more about ${p.title}. What was hard about building it?`)}
                        className="ml-auto inline-flex items-center gap-1.5 font-medium text-fg hover:text-accent"
                      >
                        Ask the AI about it <ArrowUpRight className="size-4" />
                      </button>
                    </div>
                  </div>
                  <div
                    className={`relative min-h-[340px] border-line bg-bg-elev ${
                      i % 2 === 1 ? "border-b lg:order-1 lg:border-r lg:border-b-0" : "border-t lg:border-t-0 lg:border-l"
                    }`}
                  >
                    <div
                      aria-hidden
                      className="absolute inset-0 opacity-60 [background-image:radial-gradient(var(--line-strong)_1px,transparent_1px)] [background-size:18px_18px]"
                    />
                    <div className="relative h-full transition-transform duration-700 ease-out group-hover:scale-[1.02]">
                      <Visual />
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Experience ---------------- */
export function Experience() {
  const [open, setOpen] = useState(0);
  return (
    <section id="experience" className="border-t border-line py-24 sm:py-32">
      <div className="container-x">
        <SectionHeading index="02" eyebrow="Experience" title="Where I've" accent="shipped." />
        <div className="divide-y divide-line border-y border-line">
          {experience.map((job, i) => {
            const isOpen = open === i;
            return (
              <Reveal key={job.company}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="group grid w-full grid-cols-[1fr_auto] items-center gap-4 py-7 text-left md:grid-cols-[180px_1fr_auto]"
                >
                  <span className="hidden font-mono text-xs text-faint md:block">{job.period}</span>
                  <span>
                    <span className="block text-xl font-semibold tracking-[-0.02em] transition-colors group-hover:text-accent sm:text-2xl">
                      {job.title}
                    </span>
                    <span className="mt-1 block text-sm text-muted">
                      {job.company} · {job.place}
                      <span className="md:hidden"> · {job.period}</span>
                    </span>
                  </span>
                  <span
                    className={`grid size-10 place-items-center rounded-full border border-line transition-all duration-300 ${
                      isOpen ? "rotate-45 bg-fg text-bg" : "group-hover:border-fg"
                    }`}
                  >
                    <Plus className="size-4" />
                  </span>
                </button>
                <motion.div
                  initial={false}
                  animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
                  transition={{ duration: 0.4, ease }}
                  className="overflow-hidden"
                >
                  <div className="pb-8 md:pl-[196px]">
                    <ul className="space-y-3">
                      {job.points.map((pt) => (
                        <li key={pt} className="flex gap-3 leading-relaxed text-muted">
                          <span className="mt-2.5 h-px w-3 shrink-0 bg-accent" />
                          {pt}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {job.stack.map((t) => (
                        <span key={t} className="chip">{t}</span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Other projects ---------------- */
export function Projects() {
  return (
    <section id="projects" className="border-t border-line py-24 sm:py-32">
      <div className="container-x">
        <SectionHeading index="03" eyebrow="More projects" title="Things I built to" accent="learn by doing.">
          <a href={profile.links.github} target="_blank" rel="noreferrer" className="btn btn-ghost">
            <GitHubIcon className="size-4" /> All repositories
          </a>
        </SectionHeading>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p, i) => (
            <Reveal key={p.title} delay={(i % 3) * 0.08} className="h-full">
              <SpotlightCard
                theme="light"
                spotlightColor="#d9541e"
                intensity={0.35}
                className="flex h-full flex-col !p-6"
                style={{
                  ["--spotlight-card-surface" as string]: "var(--card)",
                  ["--spotlight-card-border" as string]: "var(--line)",
                  ["--spotlight-card-shadow" as string]: "var(--shadow)",
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-semibold tracking-[-0.02em]">{p.title}</h3>
                  <div className="relative z-[2] flex gap-1">
                    {p.href && (
                      <a
                        href={p.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${p.title} on GitHub`}
                        className="grid size-8 place-items-center rounded-full border border-line text-muted transition-colors hover:border-fg hover:text-fg"
                      >
                        <GitHubIcon className="size-3.5" />
                      </a>
                    )}
                    {p.demo && (
                      <a
                        href={p.demo}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${p.title} live demo`}
                        className="grid size-8 place-items-center rounded-full bg-fg text-bg transition-colors hover:bg-accent"
                      >
                        <ArrowUpRight className="size-3.5" />
                      </a>
                    )}
                  </div>
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{p.blurb}</p>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {p.stack.map((t) => (
                    <span key={t} className="chip">{t}</span>
                  ))}
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- About ---------------- */
export function About() {
  return (
    <section id="about" className="border-t border-line py-24 sm:py-32">
      <div className="container-x">
        <SectionHeading index="04" eyebrow="About" title="A builder who cares about" accent="the last 10%." />
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal className="space-y-5 text-lg leading-relaxed text-muted">
            <p>
              I&apos;m a Computer Science student at Bennett University specialising in AI, and I&apos;ve spent most of
              my time shipping software that people depend on every day: accounting and audit tools for a CA firm, a
              legal marketplace, an OCR pipeline that turned stacks of paper into clean spreadsheets.
            </p>
            <p>
              I like the unglamorous parts: idempotent ledgers, bundle budgets, rate limits, encryption at rest, smoke
              tests that run before every deploy. I use AI where it earns its place, like grounded retrieval with
              citations, and plain rules where they work better.
            </p>
            <p className="text-fg">
              I&apos;m currently building <span className="font-serif text-xl italic">BookMyLawyer</span>, and I&apos;m
              always happy to talk about software engineering, startups and AI.
            </p>
          </Reveal>

          <Reveal delay={0.1} className="space-y-4">
            <div className="card p-6">
              <p className="eyebrow mb-3">Education</p>
              <p className="font-semibold">{education.school}</p>
              <p className="mt-1 text-sm text-muted">{education.degree}</p>
              <div className="mt-3 flex justify-between font-mono text-xs text-faint">
                <span>{education.period}</span>
                <span className="text-accent">{education.grade}</span>
              </div>
            </div>
            <div className="card p-6">
              <p className="eyebrow mb-3">Recognition</p>
              <ul className="space-y-3">
                {achievements.map((a) => (
                  <li key={a.title} className="flex gap-4">
                    <span className="w-14 shrink-0 font-mono text-xs leading-6 text-faint">{a.year}</span>
                    <span className="text-sm">
                      <span className="font-medium">{a.title}</span>
                      <span className="block text-muted">{a.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="mt-14">
          <p className="eyebrow mb-5">Toolbox</p>
          <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {skills.map((s) => (
              <div key={s.group} className="border-t border-line pt-4">
                <p className="mb-2.5 text-sm font-semibold">{s.group}</p>
                <p className="text-sm leading-relaxed text-muted">{s.items.join(" · ")}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- Footer ---------------- */
export function Footer() {
  return (
    <footer className="border-t border-line py-10">
      <div className="container-x flex flex-col gap-4 text-sm text-faint sm:flex-row sm:items-center sm:justify-between">
        <p>
          © 2026 {profile.name}. Built with Next.js, Motion and{" "}
          <a href="https://reactbits.dev" target="_blank" rel="noreferrer" className="link-underline hover:text-fg">
            React Bits
          </a>
          .
        </p>
        <a href="#top" className="link-underline hover:text-fg">
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
