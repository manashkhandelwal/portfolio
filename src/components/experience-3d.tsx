"use client";

import dynamic from "next/dynamic";
import { useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { Role } from "./three/role-scene";
import { useInView, useIsDark } from "@/lib/use-scene-env";

const RoleScene = dynamic(() => import("./three/role-scene"), {
  ssr: false,
  loading: () => <div className="size-full" />,
});

const ease = [0.22, 1, 0.36, 1] as const;

/* ---------------- What I'm doing now ---------------- */

const NOW = [
  { verb: "Building", what: "BookMyLawyer, legal help that starts free", fact: "pre-launch", href: "#experience" },
  { verb: "Interning", what: "BookMyCA, three production apps", fact: "450+ commits", href: "#experience" },
  { verb: "Freelancing", what: "Document OCR for a school olympiad", fact: "53,567 forms", href: "#experience" },
  { verb: "Launching", what: "Kya Pehno?, a family wardrobe app", fact: "Android beta", href: "#work" },
  { verb: "Practising", what: "Data structures on LeetCode", fact: "337 solved", href: "https://leetcode.com/u/manashkhandelwal/" },
  { verb: "Studying", what: "B.Tech CSE (AI) at Bennett University", fact: "CGPA 8.64", href: "#about" },
];

export function Now() {
  return (
    <section id="now" aria-labelledby="now-title" className="py-24 sm:py-32">
      <div className="container-x">
        <h2 id="now-title" className="mb-10 text-[clamp(2.6rem,6vw,4.5rem)] font-bold leading-none tracking-[-0.05em]">
          Right now
        </h2>
        <ul className="border-t border-line">
          {NOW.map((n) => {
            const external = n.href.startsWith("http");
            return (
              <li key={n.verb} className="border-b border-line">
                <a
                  href={n.href}
                  {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-4 sm:grid-cols-[150px_1fr_auto] sm:py-5"
                >
                  <span className="text-sm text-faint">{n.verb}</span>
                  <span className="col-span-2 row-start-2 text-[1.05rem] font-medium tracking-[-0.01em] transition-colors group-hover:text-accent sm:col-span-1 sm:row-start-auto">
                    {n.what}
                  </span>
                  <span className="flex items-center gap-2 text-sm font-semibold tabular-nums">
                    {n.fact}
                    <ArrowUpRight className="size-4 text-faint transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- Experience with a 3D object per role ---------------- */

type Job = {
  id: Role;
  tab: string;
  years: string;
  org: string;
  role: string;
  headline: string;
  rows: [string, string][];
  link?: { href: string; label: string };
};

const JOBS: Job[] = [
  {
    id: "bookmyca",
    tab: "BookMyCA",
    years: "2026",
    org: "BookMyCA (Aayu Consulting Group)",
    role: "Software Developer Intern · Jul 2026 – present · Jaipur",
    headline: "Made a CA firm's software 87% lighter, and its website 50 times more visible.",
    rows: [
      ["Commits", "450+ across three production apps, used daily by about 25 staff"],
      ["Speed", "Main bundle 3,636 kB to 459 kB; first load on slow 4G about 5 s to 0.7 s"],
      ["Tax and audit", "GSTR-1 export, live Tally sync, trial balance checked ledger by ledger"],
      ["Real time", "Team chat with group calls over Socket.IO and WebRTC, 2FA, an Android app"],
      ["Search", "211K Google impressions in three months, with scheme pages for 18+ states"],
    ],
    link: { href: "https://www.bookmyca.in", label: "bookmyca.in" },
  },
  {
    id: "bookmylawyer",
    tab: "BookMyLawyer",
    years: "2026",
    org: "BookMyLawyer",
    role: "Founder and engineer · 2026 – present",
    headline: "Building free legal help for India that shows its sources.",
    rows: [
      ["Vidhi AI", "Answers only from statutes and court judgments, citing the exact PDF page"],
      ["Retrieval", "BGE embeddings, FAISS and BM25 fused, then a cross-encoder reranker"],
      ["Payments", "Prepaid wallet with an idempotent ledger and GST-aware invoices"],
      ["Privacy", "Encrypted chats, contact details masked, data export and deletion"],
      ["Status", "Pre-launch, pitched at Bennett Hatchery, 191-check smoke suite"],
    ],
  },
  {
    id: "freelance",
    tab: "Freelance",
    years: "2024",
    org: "Freelance",
    role: "Software developer · Jun 2024 – present · Remote",
    headline: "Turned 53,567 handwritten forms into clean spreadsheets.",
    rows: [
      ["Scale", "12 districts of a school olympiad in Bihar and Jharkhand"],
      ["Cost", "One cached Google Vision call per form, about ₹0.13 each"],
      ["Accuracy", "A PyTorch digit reader and AI review took names from 78% to 99%"],
      ["People", "Only 8.3% of forms needed someone to check them by hand"],
      ["Also", "QR verification for 547 certificates; a SvelteKit laundry platform"],
    ],
  },
];

export function Experience3D() {
  const [idx, setIdx] = useState(0);
  const dark = useIsDark();
  const stageRef = useRef<HTMLDivElement>(null);
  const active = useInView(stageRef);
  const job = JOBS[idx];

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (idx + (e.key === "ArrowRight" ? 1 : JOBS.length - 1)) % JOBS.length;
    setIdx(next);
    document.getElementById(`tab-${JOBS[next].id}`)?.focus();
  };

  return (
    <section id="experience" aria-labelledby="exp-title" className="py-24 sm:py-32">
      <div className="container-x">
        <h2 id="exp-title" className="mb-8 text-[clamp(2.6rem,6vw,4.5rem)] font-bold leading-none tracking-[-0.05em]">
          Experience
        </h2>

        <div role="tablist" aria-label="Roles" onKeyDown={onKey} className="grid grid-cols-3 gap-3 sm:gap-5">
          {JOBS.map((j, i) => {
            const on = i === idx;
            return (
              <button
                key={j.id}
                id={`tab-${j.id}`}
                role="tab"
                type="button"
                aria-selected={on}
                aria-controls="role-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setIdx(i)}
                className="group pt-1 text-left"
              >
                <span className="relative block h-0.5 overflow-hidden rounded-full bg-line-strong">
                  <motion.span
                    className="absolute inset-y-0 left-0 bg-accent"
                    initial={false}
                    animate={{ width: on ? "100%" : "0%" }}
                    transition={{ duration: 0.5, ease }}
                  />
                </span>
                <span className="mt-2.5 flex items-baseline justify-between gap-2 text-sm">
                  <span className={`truncate font-medium ${on ? "text-fg" : "text-faint group-hover:text-fg"}`}>{j.tab}</span>
                  <span className="hidden text-faint tabular-nums sm:inline">{j.years}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div
          id="role-panel"
          role="tabpanel"
          aria-labelledby={`tab-${job.id}`}
          className="mt-10 grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_1fr] md:gap-10"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease }}
              className="order-2 md:order-1"
            >
              <p className="font-semibold">{job.org}</p>
              <p className="mt-0.5 text-sm text-muted">{job.role}</p>
              <p className="mt-5 max-w-xl text-[clamp(1.7rem,3.4vw,2.6rem)] font-bold leading-[1.05] tracking-[-0.04em]">
                {job.headline}
              </p>
              <dl className="mt-7 border-t border-line">
                {job.rows.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[110px_1fr] gap-4 border-b border-line py-3 text-sm sm:grid-cols-[130px_1fr]">
                    <dt className="font-semibold">{k}</dt>
                    <dd className="text-muted">{v}</dd>
                  </div>
                ))}
              </dl>
              {job.link && (
                <a
                  href={job.link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:text-accent hover:underline"
                >
                  {job.link.label} <ArrowUpRight className="size-4" />
                </a>
              )}
            </motion.div>
          </AnimatePresence>

          <div ref={stageRef} className="order-1 aspect-[4/3] w-full md:order-2 md:aspect-square">
            <RoleScene role={job.id} dark={dark} active={active} />
          </div>
        </div>
      </div>
    </section>
  );
}
