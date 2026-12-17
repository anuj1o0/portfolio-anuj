"use client";

import { BrandIcon } from "@/components/icons";
import { NumberTicker } from "@/components/wensity/count-up-animation";
import { Marker } from "@/components/wensity/marker";
import { ProgressiveImageLoading } from "@/components/wensity/progressive-image-loading";
import { TextCycle } from "@/components/wensity/text-cycle";
import { TextHighlight } from "@/components/wensity/text-highlight";
import { TextScramble } from "@/components/wensity/text-scramble";
import type { Social } from "@/data/resume";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "framer-motion";
import { FileText, GraduationCap, Mail, MapPin } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Globe, type Hub } from "./globe";
import { EASE, Label } from "./primitives";
import { SplitFlap } from "./splitflap";

function Tile({ children, className, delay = 0, inner }: { children: ReactNode; className?: string; delay?: number; inner?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={cn("bezel min-w-0", className)}
      initial={reduce ? false : { opacity: 0, y: 18, scale: 0.98, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      <div className={cn("bezel-inner h-full", inner)}>{children}</div>
    </motion.div>
  );
}

function useLocalTime(timeZone: string) {
  const [t, setT] = useState({ hm: "--:--", day: "" });
  useEffect(() => {
    const f = () => {
      const d = new Date();
      setT({
        hm: new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone }).format(d),
        day: new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone }).format(d),
      });
    };
    f();
    const id = setInterval(f, 10_000);
    return () => clearInterval(id);
  }, [timeZone]);
  return t;
}

/** Split the bio so one phrase can carry a highlighter sweep. */
function Bio({ text, highlight }: { text: string; highlight: string }) {
  const at = text.indexOf(highlight);
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <TextHighlight color="#cd1c18" opacity={0.28} delay={1.1} className="text-s-fg">
        {highlight}
      </TextHighlight>
      {text.slice(at + highlight.length)}
    </>
  );
}

export function ProfileBento({
  profile,
  socials,
  flaps,
  current,
  education,
  leetcode,
}: {
  profile: {
    name: string;
    firstName: string;
    lastName: string;
    avatar: string;
    bio: string;
    location: string;
    email: string;
    resume: string;
    status: string;
    role: string;
    focus: readonly string[];
    timeZone: string;
    tzLabel: string;
    tzOffset: string;
  };
  socials: Social[];
  flaps: [string, string][];
  current: { company: string; title: string; team: string; start: string; note: string; origin: Hub; hubs: Hub[] };
  education: { school: string; degree: string; start: string; end: string; cgpa: number };
  leetcode: { solved: number; rating: number };
}) {
  const time = useLocalTime(profile.timeZone);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:auto-rows-[minmax(190px,auto)] lg:grid-cols-4">
      {/* Identity */}
      <Tile className="sm:col-span-2 lg:row-span-2" inner="relative flex flex-col overflow-hidden p-6 md:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[radial-gradient(closest-side,rgba(205,28,24,0.22),transparent)]" />
        <div className="relative flex items-center gap-2 text-[12px] text-s-mute">
          <Marker variant="pulse" tone="success" size="sm" aria-hidden />
          {profile.status}
        </div>
        <h1 className="font-display relative mt-auto pt-10 text-[2.9rem] font-bold leading-[0.95] tracking-[-0.04em] sm:text-[3.6rem]">
          <span className="sr-only">{profile.name}</span>
          <span aria-hidden className="metal-text block pb-[0.04em]">
            <TextScramble text={profile.firstName} trigger={["mount", "hover"]} characters="uppercase" duration={1.1} delay={0.3} />
          </span>
          <span aria-hidden className="metal-text block pb-[0.08em]">
            <TextScramble text={profile.lastName} trigger={["mount", "hover"]} characters="uppercase" duration={1.3} delay={0.45} />
          </span>
        </h1>
        <p className="relative mt-3 flex flex-wrap items-baseline gap-x-1.5 text-[15px] font-semibold text-s-fg">
          {profile.role}
          <span className="font-medium text-s-mute">·</span>
          <TextCycle words={[...profile.focus]} interval={2800} className="font-medium text-s-mute" />
        </p>
        <p className="relative mt-4 max-w-md text-[15px] leading-relaxed text-s-mute">
          <Bio text={profile.bio} highlight="BankXL" />
        </p>
        <div className="relative mt-6 flex flex-wrap items-center gap-2">
          <a href={`mailto:${profile.email}`} className="btn-gloss inline-flex h-10 items-center gap-2 rounded-[12px] px-4 text-[14px] font-medium">
            <Mail className="size-4" strokeWidth={2} /> Email
          </a>
          <a
            href={profile.resume}
            target="_blank"
            rel="noreferrer"
            className="btn-ghost inline-flex h-10 items-center gap-2 rounded-[12px] px-4 text-[14px] font-medium text-s-fg"
          >
            <FileText className="size-4" strokeWidth={1.8} /> Resume
          </a>
          {socials.map((s) => (
            <a
              key={s.name}
              href={s.url}
              target="_blank"
              rel="noreferrer"
              aria-label={s.name}
              className="btn-ghost inline-flex size-10 items-center justify-center rounded-[12px] text-s-fg"
            >
              <BrandIcon name={s.name} className="size-4" />
            </a>
          ))}
        </div>
      </Tile>

      {/* Portrait */}
      <Tile className="lg:row-span-2" delay={0.06} inner="relative min-h-[340px] overflow-hidden">
        <ProgressiveImageLoading
          src={profile.avatar}
          alt={profile.name}
          loading="eager"
          placeholder="color"
          color="#1a1a1d"
          className="absolute inset-0 h-full w-full"
          imageClassName="h-full w-full object-cover object-top"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent" />
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-2.5 py-1 text-[11px] text-white backdrop-blur-md">
          <MapPin className="size-3" /> {profile.location}
        </span>
      </Tile>

      {/* Split-flap status board, always dark */}
      <Tile delay={0.12} inner="flex flex-col justify-between gap-4 border-white/[0.07] bg-[#0e0e10] p-4">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-white/45">Now showing</p>
        <div className="text-[12px] sm:text-[13px] lg:text-[11.5px] xl:text-[12px]">
          <SplitFlap messages={flaps} />
        </div>
      </Tile>

      {/* Local time */}
      <Tile delay={0.18} inner="flex flex-col justify-between p-5">
        <Label>Local time</Label>
        <div>
          <p className="font-display text-5xl font-bold tabular-nums tracking-[-0.04em] text-s-fg" suppressHydrationWarning>
            {time.hm}
          </p>
          <p className="mt-1 text-[13px] text-s-mute" suppressHydrationWarning>
            {time.day ? `${time.day} · ` : ""}
            {profile.tzLabel} ({profile.tzOffset})
          </p>
        </div>
      </Tile>

      {/* Current role with globe */}
      <Tile className="sm:col-span-2" delay={0.1} inner="relative grid grid-cols-[1fr_auto] items-center overflow-hidden">
        <div className="min-w-0 p-5 md:p-6">
          <Label>Currently</Label>
          <p className="font-display mt-3 text-[1.45rem] font-bold leading-tight tracking-tight text-s-fg">{current.title}</p>
          <p className="mt-1 text-[14px] text-s-fg/80">{current.company}</p>
          <p className="mt-0.5 text-[13px] text-s-mute">{current.team}</p>
          <p className="mt-3 font-mono text-[11px] text-s-mute">
            Since {current.start} · {current.note}
          </p>
        </div>
        <Globe hubs={current.hubs} origin={current.origin} className="block h-[150px] w-[130px] sm:h-[200px] sm:w-[250px]" />
      </Tile>

      {/* Education */}
      <Tile delay={0.16} inner="flex flex-col justify-between p-5">
        <div className="flex items-center justify-between">
          <Label>Education</Label>
          <GraduationCap className="size-4 text-s-mute" />
        </div>
        <div>
          <p className="font-display text-lg font-bold leading-tight tracking-tight text-s-fg">{education.school}</p>
          <p className="mt-1 text-[13px] text-s-mute">{education.degree}</p>
          <div className="mt-3 flex items-end justify-between gap-2">
            <span className="font-mono text-[11px] text-s-mute">
              {education.start} — {education.end}
            </span>
            <span className="text-right">
              <span className="font-display block text-3xl font-bold leading-none tracking-tight text-s-fg">
                <NumberTicker value={education.cgpa} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} locales="en-IN" />
              </span>
              <span className="text-[11px] text-s-mute">CGPA / 10</span>
            </span>
          </div>
        </div>
      </Tile>

      {/* LeetCode */}
      <Tile delay={0.22} inner="flex flex-col justify-between p-5">
        <div className="flex items-center justify-between">
          <Label>LeetCode</Label>
          <BrandIcon name="LeetCode" className="size-4 text-s-mute" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="font-display text-3xl font-bold leading-none tracking-tight text-s-fg">
              <NumberTicker value={leetcode.solved} suffix="+" locales="en-IN" />
            </p>
            <p className="mt-1 text-[12px] text-s-mute">problems solved</p>
          </div>
          <div>
            <p className="font-display text-3xl font-bold leading-none tracking-tight text-s-fg">
              <NumberTicker value={leetcode.rating} suffix="+" locales="en-IN" format={{ useGrouping: false }} />
            </p>
            <p className="mt-1 text-[12px] text-s-mute">contest rating</p>
          </div>
        </div>
      </Tile>
    </div>
  );
}
