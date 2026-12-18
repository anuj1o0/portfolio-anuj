"use client";

import { GitHubIcon } from "@/components/icons";
import { GitHubActivityGrid, type ActivityDay } from "@/components/wensity/github-activity-grid";
import type { Achievement } from "@/data/resume";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { Reveal } from "./ui";

/** Achievements as green signs hanging from an overhead gantry. */
export function Gantry({ items }: { items: Achievement[] }) {
  const reduce = useReducedMotion();
  return (
    <Reveal>
      <div className="relative">
        {/* Beam and posts, desktop only */}
        <div className="absolute -left-2 -right-2 top-0 hidden h-7 lg:block" aria-hidden>
          <div className="absolute inset-x-0 top-0 h-[5px] rounded-full bg-[#8a93a3] dark:bg-[#4a5262]" />
          <div className="absolute inset-x-0 bottom-0 h-[5px] rounded-full bg-[#8a93a3] dark:bg-[#4a5262]" />
          <div className="absolute inset-x-0 top-[5px] bottom-[5px] bg-[repeating-linear-gradient(60deg,transparent_0_10px,#8a93a3_10px_12px)] opacity-80 dark:bg-[repeating-linear-gradient(60deg,transparent_0_10px,#4a5262_10px_12px)]" />
        </div>
        <span className="absolute -bottom-6 -left-2 top-0 hidden w-3 rounded-sm bg-[#8a93a3] dark:bg-[#4a5262] lg:block" aria-hidden />
        <span className="absolute -bottom-6 -right-2 top-0 hidden w-3 rounded-sm bg-[#8a93a3] dark:bg-[#4a5262] lg:block" aria-hidden />

        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4 lg:px-5 lg:pt-7">
          {items.map((a, i) => (
            <li key={a.title} className="relative">
              <span className="absolute -top-7 left-[22%] hidden h-7 w-1.5 bg-[#8a93a3] dark:bg-[#4a5262] lg:block" aria-hidden />
              <span className="absolute -top-7 right-[22%] hidden h-7 w-1.5 bg-[#8a93a3] dark:bg-[#4a5262] lg:block" aria-hidden />
              <motion.div
                whileHover={reduce ? undefined : { rotate: i % 2 ? 1.2 : -1.2 }}
                transition={{ type: "spring", stiffness: 200, damping: 8 }}
                style={{ transformOrigin: "50% 0%" }}
                className="m-sign flex h-full min-h-[270px] flex-col p-5"
              >
                <p className="flex items-center justify-between text-[11px] font-black uppercase tracking-[0.16em] text-white/80">
                  {a.org}
                  <span className="rounded bg-white px-1.5 py-0.5 text-[10px] tracking-normal text-m-sign">{String(i + 1).padStart(2, "0")}</span>
                </p>
                <p className="mt-4 font-display text-[2.6rem] font-black leading-none tracking-[-0.02em]">{a.metric}</p>
                <p className="mt-1 text-[13px] font-bold text-white/85">{a.metricLabel}</p>
                <p className="mt-4 font-display text-[17px] font-extrabold leading-snug">{a.title}</p>
                <p className="mt-2 text-[13px] leading-relaxed text-white/75">{a.text}</p>
                <ArrowDown className="mt-auto size-6 self-end pt-1 text-white" strokeWidth={3} aria-hidden />
              </motion.div>
            </li>
          ))}
        </ul>
      </div>
    </Reveal>
  );
}

/** A year of GitHub contributions, read from GitHub when the site is built. */
export function CommitTraffic({ days, total, user }: { days: ActivityDay[]; total: number; user: string }) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);

  return (
    <Reveal className="mt-5">
      <div className="m-panel p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="m-label text-m-mute">Commit traffic · last 12 months</p>
            <p className="mt-1 flex items-center gap-2 text-[16px] font-black text-m-fg">
              <GitHubIcon className="size-4" />
              {total.toLocaleString("en-IN")} contributions
            </p>
          </div>
          <a href={`https://github.com/${user}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[13px] font-bold text-m-mute hover:text-m-route">
            @{user} <ArrowUpRight className="size-3.5" />
          </a>
        </div>
        <div ref={scroller} className="no-scrollbar mt-5 overflow-x-auto">
          <GitHubActivityGrid days={days} className="min-w-max" />
        </div>
      </div>
    </Reveal>
  );
}
