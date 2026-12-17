"use client";

import type { Achievement } from "@/data/resume";
import { BlurIn } from "./primitives";

export function Achievements({ items }: { items: Achievement[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {items.map((a, i) => (
        <BlurIn key={a.title} delay={(i % 2) * 0.08} className="min-w-0">
          <div className="bezel group h-full">
            <div className="bezel-inner relative flex h-full flex-col overflow-hidden p-6">
              <div className="pointer-events-none absolute -right-20 -top-20 size-56 rounded-full bg-[radial-gradient(closest-side,rgba(205,28,24,0.16),transparent)] opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
              <div className="relative flex items-start justify-between gap-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#d1301f] dark:text-[#e8452f]">{a.org}</p>
                <p className="text-right">
                  <span className="font-display block text-[1.7rem] font-bold leading-none tracking-tight text-s-fg">{a.metric}</span>
                  <span className="mt-1 block text-[11px] text-s-mute">{a.metricLabel}</span>
                </p>
              </div>
              <h3 className="font-display relative mt-6 text-xl font-bold tracking-tight text-s-fg">{a.title}</h3>
              <p className="relative mt-2 text-[14px] leading-relaxed text-s-mute">{a.text}</p>
            </div>
          </div>
        </BlurIn>
      ))}
    </div>
  );
}
