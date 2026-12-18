"use client";

import { CityMap, type Waypoint } from "@/components/map/city";
import { BlobAnimation } from "@/components/wensity/blob-animation";
import { NumberTicker } from "@/components/wensity/count-up-animation";
import { GitHubActivityGrid, type ActivityDay } from "@/components/wensity/github-activity-grid";
import { CircularProgress } from "@/components/wensity/progress";
import { TextGlitch } from "@/components/wensity/text-glitch";
import type { Answer } from "@/data/resume";
import { cn } from "@/lib/utils";
import { ArrowUpRight, Clock, GraduationCap, Moon, Sun, Zap } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AskCard } from "./ask";
import { Card, Reveal } from "./ui";

function Tile({ className, children, delay = 0 }: { className?: string; children: ReactNode; delay?: number }) {
  return (
    <Reveal delay={delay} className={cn("min-w-0", className)}>
      <Card className="h-full overflow-hidden">{children}</Card>
    </Reveal>
  );
}

function TileLabel({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <p className="sg-label flex items-center gap-2 text-m-mute">
      {icon}
      {children}
    </p>
  );
}

function useTime(timeZone: string) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  if (!now) return null;
  const time = new Intl.DateTimeFormat("en-IN", { timeZone, hour: "2-digit", minute: "2-digit", hour12: false }).format(now);
  const secs = new Intl.DateTimeFormat("en-IN", { timeZone, second: "2-digit" }).format(now).padStart(2, "0");
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", hour12: false }).format(now));
  const day = new Intl.DateTimeFormat("en-IN", { timeZone, weekday: "long" }).format(now);
  return { time, secs, day, awake: hour >= 8 && hour < 23 };
}

function ClockTile({ timeZone, city, offset }: { timeZone: string; city: string; offset: string }) {
  const t = useTime(timeZone);
  return (
    <div className="flex h-full flex-col justify-between p-5">
      <TileLabel icon={<Clock className="size-3.5" />}>Local time</TileLabel>
      <div className="mt-6">
        <p className="font-display text-[3.4rem] font-bold leading-none tracking-[-0.04em] tabular-nums text-m-fg" suppressHydrationWarning>
          {t?.time ?? "--:--"}
          <span className="ml-1 align-top text-[1.1rem] text-m-mute">{t?.secs ?? "--"}</span>
        </p>
        <p className="mt-2 flex items-center gap-1.5 text-[13.5px] text-m-mute" suppressHydrationWarning>
          {t?.awake ? <Sun className="size-3.5 text-amber-400" /> : <Moon className="size-3.5 text-m-violet" />}
          {t ? `${t.day} in ${city}` : city} · {offset}
        </p>
      </div>
    </div>
  );
}

function MapTile({ points, avatar, company, title, team, programs }: { points: Waypoint[]; avatar: string; company: string; title: string; team: string; programs: string[] }) {
  return (
    <div className="relative h-full min-h-[340px] lg:aspect-[10/7] lg:min-h-0">
      <CityMap points={points} avatar={avatar} viewBox="600 200 1000 700" compact className="absolute inset-0" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-m-panel/90 to-transparent" />
      <div className="absolute left-4 top-4 max-w-[75%]">
        <TileLabel>
          <span className="relative mr-1 flex size-2">
            <span className="m-ping absolute inset-0 rounded-full bg-emerald-500" />
            <span className="relative size-2 rounded-full bg-emerald-500" />
          </span>
          Now
        </TileLabel>
        <p className="mt-2 font-display text-[1.35rem] font-bold leading-tight tracking-tight text-m-fg">
          {title}, {company}
        </p>
        <p className="mt-0.5 text-[13.5px] text-m-mute">{team}</p>
      </div>
      <div className="pointer-events-none absolute bottom-3 left-3 right-16 flex flex-wrap gap-1.5">
        {programs.map((p) => (
          <span key={p} className="m-glass rounded-full px-2.5 py-1 text-[11.5px] font-semibold text-m-fg">
            {p}
          </span>
        ))}
      </div>
    </div>
  );
}

function GitHubTile({ days, total, user }: { days: ActivityDay[]; total: number; user: string }) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);
  return (
    <div className="flex h-full flex-col p-5">
      <div className="flex items-center justify-between gap-3">
        <TileLabel>GitHub · last 12 months</TileLabel>
        <a href={`https://github.com/${user}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[12.5px] font-medium text-m-mute hover:text-m-fg">
          @{user} <ArrowUpRight className="size-3.5" />
        </a>
      </div>
      <p className="mt-3 font-display text-2xl font-bold tracking-tight text-m-fg">
        <NumberTicker value={total} /> <span className="text-[15px] font-medium text-m-mute">contributions</span>
      </p>
      <div ref={scroller} className="no-scrollbar mt-auto overflow-x-auto pt-4">
        <GitHubActivityGrid days={days} cellSize={10} cellGap={3} className="min-w-max" />
      </div>
    </div>
  );
}

export function Bento({
  ask,
  profile,
  route,
  current,
  education,
  leetcode,
  activity,
  githubUser,
}: {
  ask: Answer[];
  profile: { name: string; avatar: string; email: string; location: string; timeZone: string; tzOffset: string };
  route: Waypoint[];
  current: { company: string; title: string; team: string; programs: string[] };
  education: { school: string; degree: string; start: string; end: string; cgpa: number };
  leetcode: { solved: number; rating: number };
  activity: { days: ActivityDay[]; total: number } | null;
  githubUser: string;
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <linearGradient id="cgpa-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="55%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#f472b6" />
          </linearGradient>
        </defs>
      </svg>
      <Reveal className="min-w-0 lg:col-span-5 lg:row-span-2">
        <AskCard answers={ask} email={profile.email} avatar={profile.avatar} />
      </Reveal>

      <Tile className="lg:col-span-7" delay={0.05}>
        <MapTile points={route} avatar={profile.avatar} {...current} />
      </Tile>

      <Tile className="sm:col-span-1 lg:col-span-3" delay={0.1}>
        <div className="flex h-full flex-col items-center justify-center gap-3 p-5 text-center">
          <BlobAnimation variant="image" src={profile.avatar} alt={profile.name} size={150} colors={["#22d3ee", "#8b5cf6", "#f472b6"]} duration={9} />
          <div>
            <p className="font-display text-lg font-bold tracking-tight text-m-fg">{profile.name}</p>
            <p className="text-[13px] text-m-mute">{profile.location}</p>
          </div>
        </div>
      </Tile>

      <Tile className="lg:col-span-4" delay={0.15}>
        <ClockTile timeZone={profile.timeZone} city={profile.location.split(",")[0]} offset={profile.tzOffset} />
      </Tile>

      <Tile className="lg:col-span-4" delay={0.05}>
        <div className="flex h-full items-center gap-5 p-5">
          <div className="relative shrink-0">
            <CircularProgress value={education.cgpa} max={10} size={104} strokeWidth={9} tone="brand" label="CGPA out of 10" showValue={false} className="[&_circle:last-of-type]:stroke-[url(#cgpa-grad)]" />
            <span className="absolute inset-0 grid place-items-center font-display text-2xl font-bold text-m-fg">
              <NumberTicker value={education.cgpa} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} />
            </span>
          </div>
          <div className="min-w-0">
            <TileLabel icon={<GraduationCap className="size-3.5" />}>Education</TileLabel>
            <p className="mt-2 font-display text-[1.15rem] font-bold leading-tight text-m-fg">{education.school}</p>
            <p className="mt-1 text-[13.5px] text-m-mute">{education.degree}</p>
            <p className="mt-1 text-[12.5px] text-m-mute">
              {education.start} – {education.end} · CGPA
            </p>
          </div>
        </div>
      </Tile>

      <Tile className="lg:col-span-4" delay={0.1}>
        <div className="flex h-full flex-col justify-between p-5">
          <TileLabel icon={<Zap className="size-3.5" />}>Impact at HERE</TileLabel>
          <div className="mt-5">
            <p className="font-display text-[3.4rem] font-bold leading-none tracking-[-0.04em] text-m-fg">
              <TextGlitch text="90+" trigger="hover" className="sg-ink" />
            </p>
            <p className="mt-2 text-[14px] leading-snug text-m-mute">hours saved every month by automating end-of-day reporting for map production.</p>
          </div>
        </div>
      </Tile>

      <Tile className="lg:col-span-4" delay={0.15}>
        <div className="flex h-full flex-col justify-between p-5">
          <TileLabel>LeetCode</TileLabel>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div>
              <p className="font-display text-[2.6rem] font-bold leading-none tracking-[-0.04em] text-m-fg">
                <NumberTicker value={leetcode.solved} suffix="+" />
              </p>
              <p className="mt-1.5 text-[13px] text-m-mute">problems solved</p>
            </div>
            <div>
              <p className="font-display text-[2.6rem] font-bold leading-none tracking-[-0.04em] text-m-fg">
                <NumberTicker value={leetcode.rating} suffix="+" format={{ useGrouping: false }} />
              </p>
              <p className="mt-1.5 text-[13px] text-m-mute">contest rating</p>
            </div>
          </div>
        </div>
      </Tile>

      {activity && activity.days.length > 0 && (
        <Tile className="lg:col-span-12" delay={0.05}>
          <GitHubTile days={activity.days} total={activity.total} user={githubUser} />
        </Tile>
      )}
    </div>
  );
}
