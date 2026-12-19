"use client";

import { TextGlitch } from "@/components/wensity/text-glitch";
import type { Achievement } from "@/data/resume";
import { Card, Reveal } from "./ui";

const TINT = ["rgb(var(--m-cyan))", "rgb(var(--m-violet))", "rgb(var(--m-violet))", "rgb(var(--m-pink))"];

/** Achievements: the number glitches when you hover the card. */
export function Wins({ items }: { items: Achievement[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((a, i) => (
        <Reveal key={a.title} delay={i * 0.06} className="min-w-0">
          <Card className="group flex h-full min-h-[300px] flex-col overflow-hidden p-5">
            <span className="pointer-events-none absolute -bottom-6 -right-2 select-none font-display text-[7rem] font-bold leading-none tracking-tighter text-m-line/[0.04]" aria-hidden>
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="pointer-events-none absolute -left-10 -top-10 size-36 rounded-full opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-40" style={{ background: TINT[i % TINT.length] }} />
            <p className="sg-label relative font-semibold" style={{ color: TINT[i % TINT.length] }}>
              {a.org}
            </p>
            <p className="relative mt-6 font-display text-[2.8rem] font-bold leading-none tracking-[-0.04em] text-m-fg">
              <TextGlitch text={a.metric} trigger="hover" />
            </p>
            <p className="relative mt-1.5 text-[13px] text-m-mute">{a.metricLabel}</p>
            <div className="relative mt-auto pt-6">
              <p className="font-display text-[17px] font-semibold leading-snug text-m-fg">{a.title}</p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-m-mute">{a.text}</p>
            </div>
          </Card>
        </Reveal>
      ))}
    </div>
  );
}
