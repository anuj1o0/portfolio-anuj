"use client";

import { TextBlurReveal } from "@/components/wensity/text-blur-reveal";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export const EASE = [0.22, 1, 0.36, 1] as const;

/** Fades and un-blurs its children as they scroll into view. */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 22, filter: "blur(10px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** A route shield, the badge on highway signs, holding a section number. */
export function Shield({ n, className }: { n: string; className?: string }) {
  return (
    <span className={cn("relative inline-flex h-11 w-10 shrink-0 items-center justify-center", className)} aria-hidden>
      <svg viewBox="0 0 40 44" className="absolute inset-0 size-full">
        <path
          d="M20 1.5c5.5 3 11 3.4 17 1.6 1.6 9.6 1.4 19-2.2 26.2C31.6 36 26 40.3 20 42.5 14 40.3 8.4 36 5.2 29.3 1.6 22.1 1.4 12.7 3 3.1 9 4.9 14.5 4.5 20 1.5Z"
          className="fill-m-route"
        />
        <path
          d="M20 4.6c4.8 2.4 9.7 2.9 14.6 1.8 1.1 8.4.8 16.4-2.3 22.6C29.5 34.7 25 38.3 20 40.2 15 38.3 10.5 34.7 7.7 29 4.6 22.8 4.3 14.8 5.4 6.4 10.3 7.5 15.2 7 20 4.6Z"
          fill="none"
          stroke="white"
          strokeOpacity="0.85"
          strokeWidth="1.4"
        />
      </svg>
      <span className="relative mt-0.5 font-display text-[15px] font-extrabold text-white dark:text-[#04121c]">{n}</span>
    </span>
  );
}

/** Section header: a route shield, the section's name and a short note. */
export function SectionHead({ n, label, title, note }: { n: string; label: string; title: string; note?: string }) {
  return (
    <div className="mb-10 flex flex-col gap-5 md:mb-12 md:flex-row md:items-end md:justify-between">
      <Reveal>
        <div className="flex items-center gap-3">
          <Shield n={n} />
          <span className="m-label text-m-mute">{label}</span>
        </div>
        <h2 className="mt-4 font-display text-[2.4rem] font-extrabold leading-[0.95] tracking-[-0.035em] text-m-fg sm:text-5xl md:text-6xl">
          {title}
        </h2>
      </Reveal>
      {note && (
        <TextBlurReveal text={note} delay={25} className="max-w-sm text-[15px] leading-relaxed text-m-mute md:text-right" />
      )}
    </div>
  );
}

export function Section({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("relative scroll-mt-24 py-20 md:py-28", className)}>
      <div className="mx-auto max-w-6xl px-5 md:px-8">{children}</div>
    </section>
  );
}

/** Turn arrows used in the navigation banner. */
export function TurnIcon({ turn, className }: { turn: "straight" | "left" | "right"; className?: string }) {
  const d =
    turn === "straight"
      ? "M12 21V4m0 0-6 6m6-6 6 6"
      : turn === "right"
        ? "M7 21v-7a5 5 0 0 1 5-5h7m0 0-4-4m4 4-4 4"
        : "M17 21v-7a5 5 0 0 0-5-5H5m0 0 4-4M5 9l4 4";
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d={d} />
    </svg>
  );
}
