"use client";

import { BrandIcon } from "@/components/icons";
import { Badge } from "@/components/wensity/badge";
import { CanvasText } from "@/components/wensity/canvas-text";
import { CoolButton } from "@/components/wensity/cool-button";
import { CopyButton } from "@/components/wensity/copy-button";
import { MorphingShapeBackground } from "@/components/wensity/morphing-shape-background";
import { TextWordFlip } from "@/components/wensity/text-word-flip";
import type { Social } from "@/data/resume";
import { motion } from "framer-motion";
import { ArrowDown, FileText, MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNotify } from "./toasts";
import { EASE } from "./ui";

/** Particle name: sized to the column, split over two lines on phones. */
function ParticleName({ first, last }: { first: string; last: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [family, setFamily] = useState<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    ro.observe(el);
    let alive = true;
    document.fonts.ready.then(() => {
      if (!alive) return;
      const f = getComputedStyle(document.documentElement).getPropertyValue("--font-bricolage").trim();
      setFamily(f || "system-ui, sans-serif");
    });
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, []);

  const lines = width && width < 640 ? [first, last] : [`${first} ${last}`];
  const longest = Math.max(...lines.map((l) => l.length));
  const fontSize = Math.round(Math.min(124, Math.max(44, (width / longest) * 1.42)));

  return (
    <h1 ref={ref} className="relative w-full text-m-fg">
      <span className="sr-only">
        {first} {last}
      </span>
      {width > 0 && family ? (
        lines.map((l, i) => (
          <div key={`${l}-${fontSize}`} style={i > 0 ? { marginTop: Math.round(fontSize * 1.1 - 160) } : undefined}>
            <CanvasText
              text={l}
              fontSize={fontSize}
              fontWeight={700}
              fontFamily={family}
              particleSize={fontSize > 90 ? 2.1 : 1.5}
              density={fontSize > 90 ? 2 : 1}
              magnetic={0.5}
              magneticRadius={120}
              className="mx-auto w-full !max-w-none"
            />
          </div>
        ))
      ) : (
        <span aria-hidden className="block font-display text-[clamp(2.75rem,10vw,9rem)] font-bold leading-none tracking-[-0.045em] opacity-0">
          {first} {last}
        </span>
      )}
    </h1>
  );
}

export function Hero({
  profile,
  socials,
  builds,
}: {
  profile: { firstName: string; lastName: string; status: string; location: string; email: string; resume: string };
  socials: Social[];
  builds: string[];
}) {
  const notify = useNotify();

  return (
    <section className="relative overflow-hidden pb-10 pt-28 md:pb-16 md:pt-36">
      <MorphingShapeBackground
        grain
        className="!absolute inset-0 -z-0 [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"
        blobs={[
          { color: "rgb(34 211 238 / 0.55)", size: 0.55, top: 8, left: 8, blur: 90, opacity: 0.55, duration: 22 },
          { color: "rgb(139 92 246 / 0.6)", size: 0.65, top: 20, left: 55, blur: 100, opacity: 0.55, duration: 26, reverse: true },
          { color: "rgb(244 114 182 / 0.5)", size: 0.45, top: 55, left: 30, blur: 100, opacity: 0.4, duration: 30 },
        ]}
      />
      <div className="sg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(60%_55%_at_50%_35%,black,transparent)]" />

      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-5 text-center md:px-8">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }} className="flex flex-wrap items-center justify-center gap-2">
          <Badge variant="success" radius="pill" size="md" pulseDot>
            {profile.status}
          </Badge>
          <Badge variant="outline" radius="pill" size="md" leftIcon={<MapPin className="size-3" />}>
            {profile.location}
          </Badge>
        </motion.div>

        <div className="mt-6 w-full">
          <ParticleName first={profile.firstName} last={profile.lastName} />
        </div>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: EASE }}
          className="mt-4 font-display text-[1.45rem] font-medium tracking-[-0.02em] text-m-fg/85 sm:text-3xl"
        >
          I build{" "}
          <span className="block whitespace-nowrap sm:inline">
            <TextWordFlip words={builds} className="font-semibold text-m-violet" />
          </span>
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.42, ease: EASE }}
          className="mt-5 max-w-xl text-[16px] leading-relaxed text-m-mute md:text-[17px]"
        >
          Software engineer on the ADAS map production team at HERE Technologies. Outside work I run BankXL and design websites for clients.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.55, ease: EASE }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <CoolButton href="#work" className="whitespace-nowrap text-[15px] font-semibold">
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              See my work <ArrowDown className="size-4" />
            </span>
          </CoolButton>
          <a href={profile.resume} target="_blank" rel="noreferrer" className="sg-ghost inline-flex h-12 items-center gap-2 rounded-[15px] px-5 text-[15px] font-semibold text-m-fg">
            <FileText className="size-4" /> Resume
          </a>
          <span className="sg-ghost inline-flex h-12 items-center gap-1 rounded-[15px] pl-4 pr-1.5 text-[14px] text-m-mute">
            <span className="hidden sm:inline">{profile.email}</span>
            <span className="sm:hidden">Email</span>
            <CopyButton value={profile.email} variant="icon" appearance="ghost" size="sm" onCopied={() => notify("Email copied", profile.email)} />
          </span>
        </motion.div>

        <motion.ul
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="mt-6 flex items-center gap-2"
        >
          {socials.map((s) => (
            <li key={s.name}>
              <a href={s.url} target="_blank" rel="noreferrer" aria-label={s.name} className="sg-ghost grid size-10 place-items-center rounded-full text-m-fg">
                <BrandIcon name={s.name} className="size-[17px]" />
              </a>
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
