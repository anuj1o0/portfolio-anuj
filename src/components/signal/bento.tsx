"use client";

import { CityMap, type Waypoint } from "@/components/map/city";
import { NumberTicker } from "@/components/wensity/count-up-animation";
import { GitHubActivityGrid, type ActivityDay } from "@/components/wensity/github-activity-grid";
import { CircularProgress } from "@/components/wensity/progress";
import { TextGlitch } from "@/components/wensity/text-glitch";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { ArrowUpRight, Camera, Clock, GraduationCap, MapPin, Moon, Sun, Zap } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Card, Reveal, useLocalTime } from "./ui";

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

function ClockTile({ timeZone, city, offset }: { timeZone: string; city: string; offset: string }) {
  const t = useLocalTime(timeZone);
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
    <div className="relative h-full min-h-[380px] lg:min-h-[500px]">
      <CityMap points={points} avatar={avatar} viewBox="590 130 1040 760" compact className="absolute inset-0" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-m-panel/90 to-transparent" />
      <div className="pointer-events-none absolute left-5 top-5 max-w-[60%] sm:max-w-[62%]">
        <TileLabel>
          <span className="relative mr-1 flex size-2">
            <span className="m-ping absolute inset-0 rounded-full bg-emerald-500" />
            <span className="relative size-2 rounded-full bg-emerald-500" />
          </span>
          Now
        </TileLabel>
        <p className="mt-2 font-display text-[1.1rem] font-bold leading-tight tracking-tight text-m-fg sm:text-[1.35rem]">
          {title}, {company}
        </p>
        <p className="mt-0.5 text-[13.5px] text-m-mute">{team}</p>
      </div>
      <div className="pointer-events-none absolute bottom-4 left-4 right-16 hidden flex-wrap gap-1.5 sm:flex">
        {programs.map((p) => (
          <span key={p} className="m-glass rounded-full px-2.5 py-1 text-[11.5px] font-semibold text-m-fg">
            {p}
          </span>
        ))}
      </div>
    </div>
  );
}

/** A full-bleed photo. Swap it in resume.ts (PHOTO). */
function PhotoTile({ photo }: { photo: { src: string; alt: string; caption?: string; place?: string } }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <figure className="group relative h-full min-h-[420px] overflow-hidden lg:min-h-[500px]">
      <motion.img
        src={photo.src}
        alt={photo.alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        ref={(el) => {
          if (el?.complete && !loaded) setLoaded(true);
        }}
        initial={false}
        animate={{ opacity: loaded ? 1 : 0, scale: loaded ? 1 : 1.08, filter: loaded ? "blur(0px)" : "blur(16px)" }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 size-full object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-[1.04]"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
      <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1.5 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-md">
        <Camera className="size-3.5" /> Best shot
      </span>
      {(photo.caption || photo.place) && (
        <figcaption className="absolute inset-x-5 bottom-5 text-white">
          {photo.caption && <p className="font-display text-xl font-bold leading-snug tracking-tight">{photo.caption}</p>}
          {photo.place && (
            <p className="mt-1 flex items-center gap-1.5 text-[13px] text-white/75">
              <MapPin className="size-3.5" /> {photo.place}
            </p>
          )}
        </figcaption>
      )}
    </figure>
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
        <GitHubActivityGrid days={days} cellSize={11} cellGap={3} />
      </div>
    </div>
  );
}

export function Bento({
  profile,
  photo,
  route,
  current,
  education,
  leetcode,
  activity,
  githubUser,
}: {
  profile: { avatar: string; location: string; timeZone: string; tzOffset: string };
  photo: { src: string; alt: string; caption?: string; place?: string };
  route: Waypoint[];
  current: { company: string; title: string; team: string; programs: string[] };
  education: { school: string; degree: string; start: string; end: string; cgpa: number };
  leetcode: { solved: number; rating: number };
  activity: { days: ActivityDay[]; total: number } | null;
  githubUser: string;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <linearGradient id="cgpa-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgb(var(--m-cyan))" />
            <stop offset="55%" stopColor="rgb(var(--m-violet))" />
            <stop offset="100%" stopColor="rgb(var(--m-pink))" />
          </linearGradient>
        </defs>
      </svg>

      <Tile className="sm:col-span-2 lg:col-span-8">
        <MapTile points={route} avatar={profile.avatar} {...current} />
      </Tile>

      <Tile className="sm:col-span-2 lg:col-span-4" delay={0.08}>
        <PhotoTile photo={photo} />
      </Tile>

      <Tile className="sm:col-span-2 lg:col-span-5" delay={0.05}>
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

      <Tile className="lg:col-span-3" delay={0.15}>
        <ClockTile timeZone={profile.timeZone} city={profile.location.split(",")[0]} offset={profile.tzOffset} />
      </Tile>

      <Tile className="sm:col-span-2 lg:col-span-4" delay={0.05}>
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
        <Tile className="sm:col-span-2 lg:col-span-8" delay={0.1}>
          <GitHubTile days={activity.days} total={activity.total} user={githubUser} />
        </Tile>
      )}
    </div>
  );
}
