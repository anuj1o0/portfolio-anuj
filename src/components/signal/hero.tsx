"use client";

import { BrandIcon } from "@/components/icons";
import { CoolButton } from "@/components/wensity/cool-button";
import { CopyButton } from "@/components/wensity/copy-button";
import { TextWordFlip } from "@/components/wensity/text-word-flip";
import { UnderlineAnimation } from "@/components/wensity/underline-animation";
import type { Photo, Social } from "@/data/resume";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Gallery } from "./gallery";
import { useNotify } from "./toasts";
import { EASE, useLocalTime } from "./ui";
import { PREVIEWS, useMumbaiWeather, WeatherCat, WeatherIcon, WeatherSky, type Scene } from "./weather";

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

/**
 * Letters swell (bolder, wider, warmer) as the cursor nears them, using the
 * display font's weight and width axes. A single wave runs across the name on
 * load so touch visitors see it too. Off for reduced motion.
 */
function useLiveType(rootRef: React.RefObject<HTMLElement | null>) {
  const reduce = useReducedMotion();
  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduce) return;
    const glyphs = Array.from(root.querySelectorAll<HTMLElement>("[data-glyph]"));
    let frame = 0;
    let wave = 0;
    let px = -1e5;
    let py = -1e5;

    const paint = () => {
      frame = 0;
      const radius = Math.max(150, root.getBoundingClientRect().width * 0.17);
      for (const g of glyphs) {
        const r = g.getBoundingClientRect();
        const t = Math.max(0, 1 - Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2)) / radius);
        g.style.setProperty("--t", (t * t * (3 - 2 * t)).toFixed(3));
      }
    };
    const aim = (x: number, y: number) => {
      px = x;
      py = y;
      if (!frame) frame = requestAnimationFrame(paint);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(wave);
      aim(e.clientX, e.clientY);
    };
    const onLeave = () => aim(-1e5, -1e5);

    const start = performance.now() + 1100;
    const sweep = (now: number) => {
      const p = (now - start) / 1500;
      if (p > 1) return aim(-1e5, -1e5);
      if (p >= 0) {
        const b = root.getBoundingClientRect();
        aim(b.left + p * b.width * 1.1, b.top + b.height * 0.5);
      }
      wave = requestAnimationFrame(sweep);
    };
    wave = requestAnimationFrame(sweep);

    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(wave);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, [rootRef, reduce]);
}

function Glyphs({ text, offset = 0 }: { text: string; offset?: number }) {
  return (
    <>
      {Array.from(text).map((ch, i) => (
        <span key={i} data-glyph className="sg-glyph" style={{ ["--i" as string]: i + offset }}>
          {ch}
        </span>
      ))}
    </>
  );
}

const TILT = [-9, 7];

/** A small stack of polaroids. Drag it around (it springs back) or click to see them all. */
function Polaroids({ photos, caption, onOpen }: { photos: Photo[]; caption: string; onOpen: () => void }) {
  const dragged = useRef(false);
  const [canDrag, setCanDrag] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const sync = () => setCanDrag(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const [front, ...back] = photos;
  if (!front) return null;
  return (
    <motion.button
      type="button"
      aria-label={`Open ${photos.length} photos of me`}
      onClick={() => {
        if (!dragged.current) onOpen();
      }}
      drag={canDrag}
      dragSnapToOrigin
      dragElastic={0.35}
      onDragStart={() => (dragged.current = true)}
      onDragEnd={() => setTimeout(() => (dragged.current = false), 0)}
      whileDrag={{ scale: 1.06, rotate: 0, cursor: "grabbing" }}
      initial={{ opacity: 0, y: 40, rotate: 14 }}
      animate={{ opacity: 1, y: 0, rotate: 5 }}
      transition={{ type: "spring", stiffness: 120, damping: 16, delay: 0.7 }}
      className="sg-polaroids group relative block aspect-[5/6] w-32 select-none outline-none sm:w-36 lg:w-[160px] [@media(pointer:fine)]:cursor-grab xl:w-[190px]"
    >
      {back.slice(0, 2).map((p, i) => (
        <span key={p.src} className="sg-polaroid absolute inset-0" style={{ ["--r" as string]: `${TILT[i]}deg` }} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.thumb} alt="" draggable={false} className="aspect-square w-full object-cover" />
        </span>
      ))}
      <span className="sg-polaroid absolute inset-0" style={{ ["--r" as string]: "0deg" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={front.thumb} alt={front.alt} draggable={false} className="aspect-square w-full object-cover" />
        <span className="mt-2 block text-center font-display text-[13px] font-bold leading-tight text-stone-800 xl:text-[14px]">{caption}</span>
      </span>
      <span className="pointer-events-none absolute -right-2 -top-2 grid size-7 place-items-center rounded-full border-2 border-white bg-m-violet text-[12px] font-extrabold text-white shadow-lg">
        {photos.length}
      </span>
    </motion.button>
  );
}

/**
 * An editorial masthead: the name set huge in letters that react to the cursor,
 * a plain-words intro beside it, a polaroid stack of me, and a strip of proof.
 */
export function Hero({
  profile,
  socials,
  builds,
  intro,
  proof,
  photos,
  photoCaption,
}: {
  profile: { firstName: string; lastName: string; status: string; location: string; email: string; resume: string; timeZone: string; tzLabel: string };
  socials: Social[];
  builds: string[];
  intro: string;
  proof: string[];
  photos: Photo[];
  photoCaption: string;
}) {
  const notify = useNotify();
  const nameRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  useLiveType(nameRef);

  // 0 shows the real weather; 1..n flip through the previews.
  const weather = useMumbaiWeather();
  const [step, setStep] = useState(0);
  const preview = step > 0 ? PREVIEWS[step - 1] : null;
  const scene: Scene | null = preview ? { ...preview, temp: null, live: false } : weather;
  const nextWeather = () => setStep((n) => (n + 1) % (PREVIEWS.length + 1));

  return (
    <section className="relative isolate overflow-hidden">
      <Gallery albums={[{ id: "me", title: "Off the clock", photos }]} open={open} onClose={() => setOpen(null)} />

      <div className="wx-ink relative">
      <WeatherSky scene={scene} />
      <div className="mx-auto max-w-6xl px-5 pb-16 pt-28 md:px-8 md:pb-20 md:pt-36">
        <Rise delay={0} className="sg-label flex items-center justify-between gap-4 text-m-mute">
          <span className="flex items-center gap-2.5">
            <span className="relative flex size-2">
              <span className="m-ping absolute inset-0 rounded-full bg-emerald-500" />
              <span className="relative size-2 rounded-full bg-emerald-500" />
            </span>
            Open to freelance work
          </span>
          <span className="flex items-center gap-3">
            <span className="hidden md:inline">
              {profile.location} · <LiveClock timeZone={profile.timeZone} label={profile.tzLabel} />
            </span>
            {scene && (
              <button
                type="button"
                onClick={nextWeather}
                title={preview ? "Previewing. Click for the next sky" : "The sky follows the weather in Mumbai. Click to preview others"}
                className="wx-chip inline-flex h-8 items-center gap-2 whitespace-nowrap rounded-full px-3 font-sans text-[12.5px] font-semibold normal-case tracking-normal text-m-fg"
              >
                <WeatherIcon scene={scene} className="size-4" />
                <span aria-live="polite">
                  {preview ? `Preview: ${scene.label}` : scene.temp === null ? "Mumbai sky" : `${scene.temp}° ${scene.label}`}
                </span>
              </button>
            )}
          </span>
        </Rise>

        <div className="relative mt-8 md:mt-10">
          <div ref={nameRef} className="grid gap-x-10 lg:grid-cols-[auto_1fr]">
            <h1 className="sg-name text-m-fg">
              <span className="sr-only">
                {profile.firstName} {profile.lastName}
              </span>
              <span aria-hidden className="block">
                <Glyphs text={profile.firstName} />
              </span>
            </h1>
            <div aria-hidden className="sg-name text-m-fg lg:col-span-2 lg:row-start-2">
              <Glyphs text={profile.lastName} offset={profile.firstName.length} />
              <span className="sg-glyph sg-ink" style={{ ["--i" as string]: profile.firstName.length + profile.lastName.length }}>
                .
              </span>
            </div>

            <Rise delay={0.4} className="mt-8 max-w-sm self-end lg:col-start-2 lg:row-start-1 lg:mt-0 lg:pb-3">
              <p className="text-[14.5px] font-semibold text-m-fg">{profile.status}</p>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-m-mute">{intro}</p>
              <p className="mt-4 font-display text-[1.6rem] font-medium leading-tight tracking-[-0.025em] text-m-fg sm:text-[1.8rem]">
                I build
                <span className="block whitespace-nowrap">
                  <TextWordFlip words={builds} className="font-semibold text-m-violet" />
                </span>
              </p>
            </Rise>
          </div>

          <div className="mt-9 flex justify-center lg:absolute lg:right-2 lg:top-1/2 lg:mt-0 lg:-translate-y-1/2">
            <Polaroids photos={photos} caption={photoCaption} onOpen={() => setOpen("me")} />
          </div>
        </div>

        <div className="relative mt-16 md:mt-[4.5rem]">
          {scene && (
            <div className="absolute bottom-full right-0 z-10 md:right-[17%]">
              <WeatherCat scene={scene} onClick={nextWeather} />
            </div>
          )}
        <Rise delay={0.55} className="flex flex-col gap-6 border-t border-m-fg/20 pt-7 md:flex-row md:items-center md:justify-between">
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
      </div>
      </div>

      <Rise delay={0.75} className="sg-marquee-wrap border-b m-hair py-4">
        <ul className="sg-marquee" aria-label="Highlights">
          {[0, 1].map((copy) =>
            proof.map((p) => (
              <li key={`${copy}-${p}`} aria-hidden={copy === 1 || undefined} className="flex shrink-0 items-center gap-4 pr-4 text-[14px] font-medium text-m-fg/80 md:text-[15px]">
                <span className="sg-fill size-1.5 rounded-full" />
                {p}
              </li>
            ))
          )}
        </ul>
      </Rise>
    </section>
  );
}
