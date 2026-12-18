"use client";

import { NumberTicker } from "@/components/wensity/count-up-animation";
import { TextPath } from "@/components/wensity/text-path";
import type { Stop } from "@/data/resume";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, Briefcase, Code2, Flag, GraduationCap, MapPin, Navigation } from "lucide-react";
import { useRef } from "react";
import { Reveal } from "./ui";

const KIND = {
  education: { icon: GraduationCap, label: "Education" },
  work: { icon: Briefcase, label: "Work" },
  freelance: { icon: Code2, label: "Freelance" },
  milestone: { icon: Flag, label: "Milestone" },
} as const;

/** A winding road with the stops written on the tarmac, scrolling past. */
export function RoadBanner({ text }: { text: string }) {
  return (
    <div className="pointer-events-none relative -mx-5 overflow-hidden md:-mx-8" aria-hidden>
      <div className="mx-auto w-full min-w-[1000px] text-white/90">
        <TextPath
          text={text}
          path="M -40 92 C 220 22, 420 132, 620 72 S 980 22, 1240 96"
          viewBox="0 0 1200 150"
          showPath
          pathColor="#2a313e"
          pathWidth={46}
          fontSize={16}
          fontWeight={800}
          letterSpacing={0.18}
          repeats={2}
          duration={40}
          separator="   ·   "
          fill="#fbbf24"
        />
      </div>
    </div>
  );
}

/** Four round speed-limit signs for the countries in the ISA specifications. */
function IsaSigns({ countries }: { countries: string[] }) {
  return (
    <div className="mt-5 flex items-center gap-3 rounded-2xl border m-hair bg-m-raise p-3">
      <div className="flex -space-x-1.5">
        {countries.map((c) => (
          <span key={c} className="grid size-10 place-items-center rounded-full border-[4px] border-[#d92d20] bg-white text-[12px] font-black text-[#111]">
            {c}
          </span>
        ))}
      </div>
      <p className="text-[12.5px] leading-snug text-m-mute">
        <span className="font-bold text-m-fg">ISA speed limit specs</span> for {countries.length} countries, with vehicle-type fallbacks.
      </p>
    </div>
  );
}

function StopCard({ stop, n, isa }: { stop: Stop; n: number; isa: string[] }) {
  const K = KIND[stop.kind];
  return (
    <article
      className={cn(
        "m-panel relative p-5 sm:p-6",
        stop.here && "ring-2 ring-m-route/70 shadow-[0_0_0_6px_rgb(var(--m-route)/0.12),0_30px_60px_-30px_rgb(var(--m-route)/0.6)]"
      )}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="m-sign inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-black uppercase tracking-wider">Exit {n}</span>
        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-m-fg">
          <K.icon className="size-3.5 text-m-route" /> {K.label}
        </span>
        <span className="inline-flex items-center gap-1 text-[12.5px] text-m-mute">
          <MapPin className="size-3" /> {stop.location}
        </span>
        {stop.here && (
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-m-route px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-white dark:text-[#04121c]">
            <Navigation className="size-3 fill-current" /> You are here
          </span>
        )}
      </div>

      <h3 className="mt-4 font-display text-[1.65rem] font-black leading-[1.05] tracking-[-0.03em] text-m-fg sm:text-[1.9rem]">{stop.place}</h3>
      <p className="mt-1 text-[15px] font-semibold text-m-route">{stop.title}</p>
      <p className="mt-3 text-[15px] leading-relaxed text-m-mute">{stop.summary}</p>

      {stop.stat && (
        <p className="mt-4 flex items-baseline gap-2">
          <span className="font-display text-5xl font-black tracking-tight text-m-fg">
            <NumberTicker value={stop.stat.value} format={{ minimumFractionDigits: stop.stat.decimals ?? 0, maximumFractionDigits: stop.stat.decimals ?? 0 }} />
          </span>
          <span className="text-[14px] font-bold text-m-mute">{stop.stat.label}</span>
        </p>
      )}

      {stop.points && (
        <ul className="mt-4 space-y-3">
          {stop.points.map((p) => (
            <li key={p.text} className="flex gap-3 text-[14.5px] leading-relaxed text-m-mute">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-m-route" />
              <span>
                {p.label && <span className="block font-bold text-m-fg">{p.label}</span>}
                {p.text}
              </span>
            </li>
          ))}
        </ul>
      )}

      {stop.here && <IsaSigns countries={isa} />}

      {(stop.tags || stop.href) && (
        <div className="mt-5 flex flex-wrap items-center gap-1.5">
          {stop.tags?.map((t) => (
            <span key={t} className="rounded-lg bg-m-line/5 px-2.5 py-1 text-[12.5px] font-semibold text-m-fg/80">
              {t}
            </span>
          ))}
          {stop.href && (
            <a href={stop.href} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-1 text-[13px] font-bold text-m-fg hover:text-m-route">
              Visit <ArrowUpRight className="size-3.5" />
            </a>
          )}
        </div>
      )}
    </article>
  );
}

/** The journey as a road that fills in with the route as you scroll. */
export function Drive({ stops, isa }: { stops: Stop[]; isa: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 65%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 26, restDelta: 0.001 });
  const top = useTransform(progress, (v) => `${Math.min(100, Math.max(0, v * 100))}%`);

  return (
    <div ref={ref} className="relative">
      {/* Road */}
      <div className="absolute bottom-0 left-[22px] top-0 w-10 -translate-x-1/2 rounded-full bg-[#2a313e] md:left-1/2 md:w-16" aria-hidden>
        <span className="absolute inset-y-3 left-[3px] w-[2px] bg-white/35" />
        <span className="absolute inset-y-3 right-[3px] w-[2px] bg-white/35" />
        <span className="m-lane absolute inset-y-4 left-1/2 w-[3px] -translate-x-1/2 opacity-80" />
        <motion.span
          className="absolute left-1/2 top-0 w-2 -translate-x-1/2 rounded-full bg-m-route shadow-[0_0_18px_rgb(var(--m-route))]"
          style={{ height: reduce ? "100%" : top }}
        />
        <motion.span className="absolute left-1/2 z-10 -translate-x-1/2 -translate-y-1/2" style={{ top: reduce ? "100%" : top }}>
          <span className="m-ping absolute inset-0 rounded-full bg-m-route" />
          <span className="relative grid size-9 place-items-center rounded-full border-[3px] border-white bg-m-route text-white shadow-lg dark:border-[#0b1220] dark:text-[#04121c] md:size-11">
            <Navigation className="size-4 rotate-[135deg] fill-current md:size-5" />
          </span>
        </motion.span>
      </div>

      <ol className="relative space-y-10 md:space-y-16">
        {stops.map((s, i) => {
          const left = i % 2 === 0;
          return (
            <li key={s.id} className="relative grid grid-cols-[44px_1fr] gap-4 md:grid-cols-[1fr_140px_1fr] md:gap-0">
              {/* Marker on the road */}
              <div className="relative flex justify-center md:col-start-2 md:row-start-1">
                <span className="sticky top-28 mt-6 flex flex-col items-center gap-2">
                  <span className="grid size-5 place-items-center rounded-full border-[3px] border-white bg-m-sign dark:border-[#0b1220]" />
                  <span className="hidden rounded-md bg-m-panel px-2 py-0.5 text-[12px] font-black text-m-fg shadow-sm md:block">{s.date}</span>
                </span>
              </div>
              <Reveal className={cn("min-w-0 md:row-start-1", left ? "md:col-start-1 md:pr-2" : "md:col-start-3 md:pl-2")}>
                <p className="mb-2 text-[12px] font-black uppercase tracking-wider text-m-mute md:hidden">{s.date}</p>
                <StopCard stop={s} n={i + 1} isa={isa} />
              </Reveal>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
