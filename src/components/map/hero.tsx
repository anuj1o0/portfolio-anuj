"use client";

import { BrandIcon } from "@/components/icons";
import { Marker } from "@/components/wensity/marker";
import { TextHighlight } from "@/components/wensity/text-highlight";
import { TextScramble } from "@/components/wensity/text-scramble";
import { TextShimmer } from "@/components/wensity/text-shimmer";
import type { Social } from "@/data/resume";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { CityMap, type Waypoint } from "./city";
import { EASE, TurnIcon } from "./ui";

type Direction = { turn: "straight" | "left" | "right"; text: string };

/** The green turn-by-turn banner, cycling through what I'm doing now. */
function DirectionsBanner({ directions }: { directions: readonly Direction[] }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((n) => (n + 1) % directions.length), 3800);
    return () => clearInterval(t);
  }, [reduce, directions.length]);
  const d = directions[i];
  const next = directions[(i + 1) % directions.length];

  return (
    <div className="w-full overflow-hidden rounded-2xl md:w-[420px] bg-m-sign text-white shadow-[0_16px_40px_-18px_rgba(0,0,0,0.6)]">
      <div className="flex items-center gap-3 p-3 pr-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white/15">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={i} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.7 }} transition={{ duration: 0.25 }}>
              <TurnIcon turn={d.turn} className="size-7" />
            </motion.span>
          </AnimatePresence>
        </span>
        <div className="min-w-0" aria-live="off">
          <p className="m-label text-white/70">Now</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={i}
              initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
              transition={{ duration: 0.35, ease: EASE }}
              className="text-[16px] font-bold leading-snug md:text-[17px]"
            >
              {d.text}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
      <div className="flex items-center gap-2 bg-black/20 px-4 py-1.5 text-[12px] text-white/80">
        <span className="font-semibold">Then</span>
        <TurnIcon turn={next.turn} className="size-3.5" />
        <span className="truncate">{next.text}</span>
      </div>
    </div>
  );
}

function useClock(timeZone: string) {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-IN", { timeZone, hour: "2-digit", minute: "2-digit", hour12: true });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const t = setInterval(tick, 15_000);
    return () => clearInterval(t);
  }, [timeZone]);
  return now;
}

type Profile = {
  firstName: string;
  lastName: string;
  name: string;
  status: string;
  location: string;
  timeZone: string;
  tzLabel: string;
  resume: string;
  avatar: string;
};

export function Hero({
  profile,
  socials,
  directions,
  points,
  readouts,
}: {
  profile: Profile;
  socials: Social[];
  directions: readonly Direction[];
  points: Waypoint[];
  readouts: { value: string; label: string }[];
}) {
  const time = useClock(profile.timeZone);

  return (
    <section id="about" className="relative scroll-mt-24 px-3 pt-[76px] md:px-5">
      <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[28px] border m-hair bg-m-panel md:h-[min(880px,calc(100svh-92px))] md:min-h-[680px]">
        <div className="relative z-10 p-3 md:absolute md:left-6 md:top-6 md:p-0">
          <DirectionsBanner directions={directions} />
        </div>
        <CityMap points={points} avatar={profile.avatar} className="relative aspect-[4/3] md:absolute md:inset-0 md:aspect-auto" />

        {/* Wash behind the text so it stays readable over the map */}
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[54%] bg-gradient-to-r from-m-bg via-m-bg/75 to-transparent md:block" />
        <div className="pointer-events-none absolute inset-x-0 top-0 hidden h-40 bg-gradient-to-b from-m-bg/50 to-transparent md:block" />


        <div className="relative z-10 border-t m-hair p-6 md:absolute md:bottom-6 md:left-6 md:max-w-[560px] md:border-0 md:p-0">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.15 }}>
            <p className="inline-flex items-center gap-2 rounded-full border m-hair bg-m-panel/70 py-1 pl-2 pr-3 text-[13px] font-semibold text-m-fg backdrop-blur">
              <Marker variant="pulse" tone="success" size="sm" />
              {profile.status}
            </p>

            <h1 className="mt-5 font-display text-[3.4rem] font-black leading-[0.86] tracking-[-0.045em] text-m-fg sm:text-[4.6rem] md:text-[5.6rem]">
              <span className="sr-only">{profile.name}</span>
              <span aria-hidden className="block">
                <TextScramble text={profile.firstName} trigger={["mount", "hover"]} duration={900} />
              </span>
              <span aria-hidden className="block text-m-route">
                <TextScramble text={`${profile.lastName}.`} trigger={["mount", "hover"]} duration={1200} delay={150} />
              </span>
            </h1>

            <p className="mt-5 max-w-[30rem] text-[16.5px] leading-relaxed text-m-mute md:text-[17.5px]">
              I&apos;m a software engineer on the ADAS map production team at HERE Technologies. I also build and run{" "}
              <TextHighlight color="rgb(var(--m-route))" opacity={0.28} delay={900} className="font-semibold text-m-fg">
                BankXL
              </TextHighlight>
              , a live SaaS, and design websites for clients.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <a href="#work" className="m-go inline-flex h-11 items-center gap-2 rounded-full px-5 text-[15px] font-bold">
                <TextShimmer text="Start the drive" baseColor="currentColor" shimmerColor="rgba(255,255,255,0.95)" duration={2.6} className="font-bold" />
                <ArrowDown className="size-4" />
              </a>
              <a href={profile.resume} target="_blank" rel="noreferrer" className="m-ghost inline-flex h-11 items-center gap-2 rounded-full px-5 text-[15px] font-semibold text-m-fg">
                <FileText className="size-4" /> Resume
              </a>
              <span className="mx-1 hidden h-6 w-px bg-m-line/15 sm:block" />
              {socials.map((s) => (
                <a
                  key={s.name}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.name}
                  className="m-ghost grid size-11 place-items-center rounded-full text-m-fg"
                >
                  <BrandIcon name={s.name} className="size-[18px]" />
                </a>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Trip readout, like the bottom bar of a navigation app */}
        <div className="relative z-10 grid grid-cols-2 border-t m-hair sm:grid-cols-4 md:hidden xl:absolute xl:right-6 xl:top-6 xl:flex xl:rounded-2xl xl:border-0 xl:m-glass">
          <div className="px-5 py-3 xl:border-r m-hair">
            <p className="font-display text-[22px] font-extrabold leading-none tabular-nums text-m-fg" suppressHydrationWarning>
              {time ?? "--:--"}
            </p>
            <p className="mt-1 text-[11.5px] text-m-mute">
              {profile.location.split(",")[0]} · {profile.tzLabel}
            </p>
          </div>
          {readouts.map((r, i) => (
            <div key={r.label} className={`px-5 py-3 ${i < readouts.length - 1 ? "xl:border-r m-hair" : ""}`}>
              <p className="font-display text-[22px] font-extrabold leading-none text-m-fg">{r.value}</p>
              <p className="mt-1 text-[11.5px] text-m-mute">{r.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
