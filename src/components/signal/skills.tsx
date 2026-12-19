"use client";

import { HoverCard, HoverCardContent, HoverCardDescription, HoverCardTitle, HoverCardTrigger } from "@/components/wensity/hover-card";
import type { SkillLayer } from "@/data/resume";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useState } from "react";
import { Card, Reveal } from "./ui";

const SPAN: Record<string, string> = {
  languages: "lg:col-span-2",
  frontend: "lg:col-span-2",
  ai: "lg:col-span-2",
  backend: "lg:col-span-3",
  platform: "lg:col-span-3",
};

/** Skills grouped by area. Hover a skill to see where I've used it. */
export function Skills({ layers }: { layers: SkillLayer[] }) {
  const [focus, setFocus] = useState<string>("all");
  const tabs = [{ id: "all", label: "All", color: "rgb(var(--m-violet))" }, ...layers.map((l) => ({ id: l.id, label: l.label, color: l.color }))];

  return (
    <Reveal>
      <div role="tablist" aria-label="Filter skills" className="no-scrollbar -mx-5 mb-5 flex gap-1 overflow-x-auto px-5 md:mx-0 md:px-0">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={focus === t.id}
            onClick={() => setFocus(t.id)}
            className={cn("relative shrink-0 rounded-full px-4 py-2 text-[13.5px] font-medium transition-colors", focus === t.id ? "text-m-fg" : "text-m-mute hover:text-m-fg")}
          >
            {focus === t.id && <motion.span layoutId="skill-tab" className="absolute inset-0 rounded-full border m-hair bg-m-panel" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
            <span className="relative flex items-center gap-2">
              <span className="size-2 rounded-full" style={{ background: t.color }} />
              {t.label}
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-flow-dense lg:grid-cols-6">
        {layers.map((l) => {
          const dim = focus !== "all" && focus !== l.id;
          return (
            <Card key={l.id} className={cn("p-5 transition-[opacity,filter,transform] duration-500", SPAN[l.id], dim && "scale-[0.985] opacity-35 blur-[1px]")}>
              <div className="pointer-events-none absolute -right-10 -top-12 size-40 rounded-full opacity-25 blur-3xl" style={{ background: l.color }} />
              <div className="relative flex items-center justify-between">
                <p className="sg-label font-semibold" style={{ color: l.color }}>
                  {l.label}
                </p>
                <span className="font-mono text-[12px] text-m-mute">{String(l.skills.length).padStart(2, "0")}</span>
              </div>
              <ul className="relative mt-4 flex flex-wrap gap-2">
                {l.skills.map((s) => (
                  <li key={s.name}>
                    <HoverCard openDelay={120} closeDelay={80}>
                      <HoverCardTrigger asChild>
                        <button
                          type="button"
                          className="group inline-flex items-center gap-2 rounded-xl border m-hair bg-m-raise/70 px-3 py-2 text-[14px] font-medium text-m-fg transition-all hover:-translate-y-0.5 hover:border-transparent hover:shadow-[0_8px_24px_-12px_var(--c)]"
                          style={{ ["--c" as string]: l.color }}
                        >
                          <span className="size-1.5 rounded-full" style={{ background: l.color }} />
                          {s.name}
                        </button>
                      </HoverCardTrigger>
                      <HoverCardContent width="sm" side="top">
                        <HoverCardTitle>{s.name}</HoverCardTitle>
                        <HoverCardDescription>{s.used ? `Used in ${s.used}.` : `Part of my ${l.label.toLowerCase()} toolkit.`}</HoverCardDescription>
                      </HoverCardContent>
                    </HoverCard>
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>
    </Reveal>
  );
}
