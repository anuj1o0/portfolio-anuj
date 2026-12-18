"use client";

import { BrandIcon } from "@/components/icons";
import { CoolButton } from "@/components/wensity/cool-button";
import { CopyButton } from "@/components/wensity/copy-button";
import { MorphingShapeBackground } from "@/components/wensity/morphing-shape-background";
import { TextChromaReveal } from "@/components/wensity/text-chroma-reveal";
import { TextWordFlip } from "@/components/wensity/text-word-flip";
import { UnderlineAnimation } from "@/components/wensity/underline-animation";
import type { Social } from "@/data/resume";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { useNotify } from "./toasts";
import { EASE, SPECTRUM, useLocalTime } from "./ui";

function Rise({ children, delay, className }: { children: ReactNode; delay: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 18, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function LiveClock({ timeZone, label }: { timeZone: string; label: string }) {
  const t = useLocalTime(timeZone);
  return (
    <span className="tabular-nums" suppressHydrationWarning>
      {t ? t.time : "--:--"} {label}
    </span>
  );
}

const NAME = "font-display font-bold leading-[0.84] tracking-[-0.06em] text-[clamp(4.2rem,15.5vw,12.5rem)]";

/**
 * An editorial masthead: the name set huge and painted in by a chroma sweep,
 * a short first-person intro tucked beside it, and plain text links.
 */
export function Hero({
  profile,
  socials,
  builds,
  headline,
}: {
  profile: { firstName: string; lastName: string; status: string; location: string; email: string; resume: string; avatar: string; timeZone: string; tzLabel: string };
  socials: Social[];
  builds: string[];
  headline: string;
}) {
  const notify = useNotify();

  return (
    <section className="relative isolate overflow-hidden">
      <MorphingShapeBackground
        grain
        className="!absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black_40%,transparent)]"
        blobs={[
          { color: "rgb(var(--m-cyan) / 0.5)", size: 0.5, top: -18, left: 48, blur: 110, opacity: 0.5, duration: 24 },
          { color: "rgb(var(--m-violet) / 0.5)", size: 0.55, top: 8, left: 70, blur: 120, opacity: 0.45, duration: 28, reverse: true },
          { color: "rgb(var(--m-pink) / 0.4)", size: 0.4, top: 40, left: -8, blur: 120, opacity: 0.3, duration: 32 },
        ]}
      />
      <div className="sg-grid pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(70%_60%_at_70%_20%,black,transparent)]" />

      <div className="mx-auto max-w-6xl px-5 pb-14 pt-28 md:px-8 md:pb-20 md:pt-36">
        <Rise delay={0} className="sg-label flex items-center justify-between gap-4 text-m-mute">
          <span className="flex items-center gap-2.5">
            <span className="relative flex size-2">
              <span className="m-ping absolute inset-0 rounded-full bg-emerald-500" />
              <span className="relative size-2 rounded-full bg-emerald-500" />
            </span>
            Open to freelance work
          </span>
          <span className="hidden sm:inline">
            {profile.location} · <LiveClock timeZone={profile.timeZone} label={profile.tzLabel} />
          </span>
        </Rise>

        <div className="mt-8 grid gap-x-12 md:mt-10 lg:grid-cols-[auto_1fr]">
          <h1 className={`${NAME} text-m-fg`}>
            <span className="sr-only">
              {profile.firstName} {profile.lastName}
            </span>
            <span aria-hidden className="block">
              <TextChromaReveal as="span" text={profile.firstName} colors={SPECTRUM} duration={1.3} />
            </span>
          </h1>

          <div aria-hidden className={`${NAME} text-m-fg lg:col-span-2 lg:row-start-2`}>
            <TextChromaReveal as="span" text={profile.lastName} colors={SPECTRUM} duration={1.3} delay={0.18} />
            <span className="sg-ink">.</span>
          </div>

          <Rise delay={0.35} className="mt-8 max-w-md self-end lg:col-start-2 lg:row-start-1 lg:mt-0 lg:justify-self-end lg:pb-4">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={profile.avatar} alt="" width={44} height={44} className="size-11 rounded-full object-cover ring-2 ring-m-violet/40 ring-offset-2 ring-offset-m-bg" />
              <p className="text-[14px] leading-snug text-m-mute">
                <span className="font-semibold text-m-fg">{profile.status}</span>
                <br />
                {headline}
              </p>
            </div>
            <p className="mt-5 font-display text-[1.6rem] font-medium leading-tight tracking-[-0.025em] text-m-fg sm:text-[1.85rem]">
              I build
              <span className="block whitespace-nowrap">
                <TextWordFlip words={builds} className="font-semibold text-m-violet" />
              </span>
            </p>
          </Rise>
        </div>

        <Rise delay={0.55} className="mt-12 flex flex-col gap-6 border-t m-hair pt-7 md:mt-16 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <CoolButton href="#work" className="text-[15px] font-semibold">
              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                See my work <ArrowDown className="size-4" />
              </span>
            </CoolButton>
            <span className="sg-ghost inline-flex h-12 min-w-0 items-center gap-1 rounded-[15px] pl-4 pr-1.5 text-[14px] text-m-fg">
              <span className="truncate">{profile.email}</span>
              <CopyButton value={profile.email} variant="icon" appearance="ghost" size="sm" onCopied={() => notify("Email copied", profile.email)} />
            </span>
          </div>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px] font-medium text-m-fg">
            <li>
              <UnderlineAnimation href={profile.resume} target="_blank" rel="noreferrer" variant="slide" className="inline-flex items-center gap-1">
                Resume <ArrowUpRight className="size-3.5 text-m-mute" />
              </UnderlineAnimation>
            </li>
            {socials.map((s) => (
              <li key={s.name}>
                <UnderlineAnimation href={s.url} target="_blank" rel="noreferrer" variant="slide" className="inline-flex items-center gap-1.5">
                  <BrandIcon name={s.name} className="size-4 text-m-mute" />
                  {s.name}
                </UnderlineAnimation>
              </li>
            ))}
          </ul>
        </Rise>
      </div>
    </section>
  );
}
