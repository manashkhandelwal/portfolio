"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { ArrowDown, FileText, Sparkles } from "lucide-react";
import { profile } from "@/content/profile";
import { GitHubIcon, LinkedInIcon } from "./icons";
import { openChat } from "./chat/chat-events";
import { useInView, useIsSmall } from "@/lib/use-scene-env";

const NightScene = dynamic(() => import("./three/night-scene"), { ssr: false });

/**
 * Scroll-driven hero.
 * 1. The page colour covers the night scene, except through the letters of the name.
 * 2. Scrolling flies through the letters into the scene, and a line types itself out.
 * 3. Further down the sky turns to dawn and the scene fades into the page.
 */
export function Hero3D() {
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const small = useIsSmall();
  const active = useInView(stage, "0px");
  // Measured by hand: motion's scroll-timeline acceleration mis-maps this sticky section.
  const scrollYProgress = useMotionValue(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const total = el.offsetHeight - window.innerHeight;
      const top = el.getBoundingClientRect().top;
      scrollYProgress.set(total > 0 ? Math.min(1, Math.max(0, -top / total)) : 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [scrollYProgress]);

  // Ease in: the name grows slowly at first, then rushes past the camera.
  const coverScale = useTransform(scrollYProgress, [0, 0.12, 0.3], reduced ? [1, 1, 1] : [1, 1.8, 18]);
  const coverOpacity = useTransform(scrollYProgress, reduced ? [0.05, 0.2] : [0.22, 0.3], [1, 0]);
  const introOpacity = useTransform(scrollYProgress, [0, 0.1], [1, 0]);
  const introY = useTransform(scrollYProgress, [0, 0.1], [0, -40]);
  const typed = useTransform(scrollYProgress, [0.3, 0.52], [100, 0]);
  const lineClip = useTransform(typed, (v) => `inset(0 ${v}% 0 0)`);
  const lineOpacity = useTransform(scrollYProgress, [0.28, 0.32, 0.8, 0.9], [0, 1, 1, 0]);
  const morningOpacity = useTransform(scrollYProgress, [0.66, 0.76, 0.9, 0.97], [0, 1, 1, 0]);
  const fadeOut = useTransform(scrollYProgress, [0.88, 1], [0, 1]);

  return (
    <section id="top" ref={ref} aria-label="Introduction" className="relative h-[300vh] md:h-[340vh]">
      <div ref={stage} className="sticky top-0 h-dvh overflow-hidden bg-[#07071a]">
        <NightScene progress={scrollYProgress} small={small} active={active} />

        {/* Page-coloured cover with the name cut out of it */}
        <motion.div
          aria-hidden
          style={{ scale: coverScale, opacity: coverOpacity, transformOrigin: "50% 82%" }}
          className="pointer-events-none absolute inset-0 flex flex-col"
        >
          <div className="-mb-px flex-1 bg-bg" />
          <NameCut id="name-cut-wide" className="hidden md:block" lines={[{ text: "MANASH", size: 262 }]} />
          <NameCut
            id="name-cut-narrow"
            className="md:hidden"
            lines={[
              { text: "MANASH", size: 262 },
              { text: "KHANDELWAL", size: 168 },
            ]}
          />
          <div className="h-[11vh] bg-bg md:h-[4vh]" />
        </motion.div>

        {/* Intro, sitting on the cover */}
        <motion.div style={{ opacity: introOpacity, y: introY }} className="absolute inset-x-0 top-0 pt-24 sm:pt-28">
          <div className="container-x grid gap-8 md:grid-cols-[1.15fr_1fr] md:items-end">
            <div>
              <p className="mb-5 flex items-center gap-2.5 text-sm text-muted">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-accent" />
                </span>
                Open to roles and freelance work
              </p>
              <h1 className="text-[clamp(2.6rem,7vw,5.4rem)] font-bold leading-[0.95] tracking-[-0.05em] text-fg">
                Full-stack engineer and founder
              </h1>
            </div>
            <div className="max-w-md md:pb-2">
              <p className="text-[1.05rem] leading-relaxed text-muted">
                I build BookMyLawyer, ship production code at BookMyCA, and turned 53,567 handwritten forms into
                clean spreadsheets for a client.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <a href={profile.links.resume} target="_blank" rel="noreferrer" className="btn btn-primary">
                  <FileText className="size-4" /> Résumé
                </a>
                <button type="button" onClick={() => openChat()} className="btn btn-ghost">
                  <Sparkles className="size-4" /> Ask my AI
                </button>
                <a href={profile.links.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="btn btn-ghost !px-3">
                  <GitHubIcon className="size-4" />
                </a>
                <a href={profile.links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="btn btn-ghost !px-3">
                  <LinkedInIcon className="size-4" />
                </a>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Line typed over the night scene */}
        <motion.div style={{ opacity: lineOpacity }} className="pointer-events-none absolute inset-x-0 top-[16%] md:top-[14%]">
          <div className="container-x">
            <motion.p
              style={{ clipPath: lineClip }}
              className="w-fit text-[clamp(2.4rem,8vw,6.5rem)] font-bold leading-[0.95] tracking-[-0.05em] text-[#f3eee3]"
            >
              I ship while
              <br />
              you sleep.
            </motion.p>
          </div>
        </motion.div>

        <motion.div
          style={{ opacity: morningOpacity }}
          className="pointer-events-none absolute inset-x-0 bottom-[8%] md:bottom-auto md:top-[17%]"
        >
          <div className="container-x flex md:justify-end">
            <p className="max-w-xs text-base leading-relaxed text-[#fff3e6] [text-shadow:0_1px_12px_rgba(0,0,0,0.45)] sm:text-lg md:text-right">
              By morning: 450+ commits in production, a legal assistant that cites its sources, and a wardrobe app in
              beta.
            </p>
          </div>
        </motion.div>

        <motion.div style={{ opacity: introOpacity }} className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
          <ArrowDown className="size-4 animate-bounce text-muted" aria-hidden />
        </motion.div>

        <motion.div aria-hidden style={{ opacity: fadeOut }} className="pointer-events-none absolute inset-0 bg-bg" />
      </div>
    </section>
  );
}

/** The page colour with the name cut out of it, so the scene shows through the letters. */
function NameCut({ id, className, lines }: { id: string; className: string; lines: { text: string; size: number }[] }) {
  const gap = 18;
  const heights = lines.map((l) => l.size * 0.86);
  const h = heights.reduce((a, b) => a + b, 0) + gap * (lines.length - 1) + 10;
  const baselines = heights.map((_, i) => heights.slice(0, i + 1).reduce((a, b) => a + b, 0) + gap * i);
  return (
    <svg viewBox={`0 0 1000 ${h}`} className={`w-full ${className}`} preserveAspectRatio="xMidYMax meet">
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height={h}>
          <rect width="1000" height={h} fill="white" />
          {lines.map((l, i) => {
            return (
              <text
                key={l.text}
                x="500"
                y={baselines[i]}
                textAnchor="middle"
                textLength="968"
                lengthAdjust="spacingAndGlyphs"
                fontSize={l.size}
                fontWeight="800"
                style={{ fontFamily: "var(--font-inter-tight), system-ui, sans-serif" }}
                fill="black"
              >
                {l.text}
              </text>
            );
          })}
        </mask>
      </defs>
      <rect width="1000" height={h} fill="var(--bg)" mask={`url(#${id})`} />
    </svg>
  );
}
