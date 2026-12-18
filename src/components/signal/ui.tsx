"use client";

import { TextBlurReveal } from "@/components/wensity/text-blur-reveal";
import { TextChromaReveal } from "@/components/wensity/text-chroma-reveal";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";

export const EASE = [0.22, 1, 0.36, 1] as const;
/** The accent spectrum, read from the theme so it follows light and dark. */
export const SPECTRUM = ["rgb(var(--m-cyan))", "rgb(var(--m-violet))", "rgb(var(--m-pink))"];

/** Fades and un-blurs its children as they scroll into view. */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24, filter: "blur(10px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.85, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Section header: a mono index, a heading painted in by a spectrum sweep, and a note. */
export function SectionHead({ n, label, title, note }: { n: string; label: string; title: string; note?: string }) {
  return (
    <div className="mb-10 grid gap-5 md:mb-14 md:grid-cols-[1fr_auto] md:items-end">
      <div>
        <Reveal>
          <p className="sg-label flex items-center gap-3 text-m-mute">
            <span className="sg-ink font-semibold">{n}</span>
            <span className="h-px w-10 bg-m-line/20" />
            {label}
          </p>
        </Reveal>
        <TextChromaReveal
          as="h2"
          text={title}
          colors={SPECTRUM}
          duration={1.1}
          startOnView
          once
          className="mt-4 font-display text-[2.5rem] font-bold leading-[0.95] tracking-[-0.04em] text-m-fg sm:text-5xl md:text-[4rem]"
        />
      </div>
      {note && <TextBlurReveal text={note} delay={22} className="max-w-sm text-[15px] leading-relaxed text-m-mute md:text-right" />}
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

/** A premium card; `glow` lights the spectrum edge on hover. */
export function Card({ children, className, glow = true, lit = false }: { children: ReactNode; className?: string; glow?: boolean; lit?: boolean }) {
  return <div className={cn("sg-card", glow && "sg-glow", lit && "sg-lit", className)}>{children}</div>;
}

/** Live local time in a time zone; null until mounted so SSR and the browser agree. */
export function useLocalTime(timeZone: string) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const t = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, []);
  if (!now) return null;
  const part = (o: Intl.DateTimeFormatOptions, locale = "en-GB") => new Intl.DateTimeFormat(locale, { timeZone, ...o }).format(now);
  const hour = Number(part({ hour: "2-digit", hour12: false }));
  return {
    time: part({ hour: "2-digit", minute: "2-digit", hour12: false }),
    secs: part({ second: "2-digit" }).padStart(2, "0"),
    day: part({ weekday: "long" }),
    awake: hour >= 8 && hour < 23,
  };
}
