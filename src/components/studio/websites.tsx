"use client";

import { AnimatedTabs } from "@/components/wensity/animated-tabs";
import { UnderlineAnimation } from "@/components/wensity/underline-animation";
import type { Site } from "@/data/resume";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { BlurIn, EASE } from "./primitives";

/** Sites I've designed and built: a card stack of screenshots beside the details. */
export function Websites({ sites }: { sites: Site[] }) {
  const [active, setActive] = useState(sites[0]?.id ?? "");
  const site = sites.find((s) => s.id === active) ?? sites[0];
  if (!site) return null;

  return (
    <BlurIn>
      <div className="bezel">
        <div className="bezel-inner grid grid-cols-1 overflow-hidden lg:grid-cols-[1fr_1.45fr]">
          <div className="relative flex min-w-0 flex-col border-b s-hairline p-6 md:p-8 lg:border-b-0 lg:border-r">
            <div className="pointer-events-none absolute -left-20 -top-24 h-64 w-80 rounded-full bg-[radial-gradient(closest-side,rgba(205,28,24,0.16),transparent)]" />
            <ol className="relative space-y-1">
              {sites.map((s, i) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => setActive(s.id)}
                    aria-pressed={s.id === active}
                    className={cn(
                      "flex w-full items-baseline gap-3 rounded-xl px-3 py-2 text-left transition-colors",
                      s.id === active ? "bg-s-line/[0.05] text-s-fg" : "text-s-mute hover:text-s-fg"
                    )}
                  >
                    <span className="font-mono text-[11px] text-[#e8452f]">0{i + 1}</span>
                    <span className="font-display text-[1.15rem] font-bold tracking-tight">{s.label}</span>
                    <span className="ml-auto font-mono text-[10.5px] uppercase tracking-wider text-s-mute">{s.kind}</span>
                  </button>
                </li>
              ))}
            </ol>

            <div className="relative mt-8 min-h-[150px] lg:mt-auto">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={site.id}
                  initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <p className="font-mono text-[11px] uppercase tracking-wider text-s-mute">{site.title}</p>
                  <p className="mt-2 text-[15px] leading-relaxed text-s-mute">{site.description}</p>
                  <UnderlineAnimation
                    href={site.url}
                    target="_blank"
                    rel="noreferrer"
                    variant="slide"
                    color="#e8452f"
                    rest
                    className="mt-4 inline-flex items-center gap-1 text-[14px] font-medium text-s-fg"
                  >
                    {site.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                    <ArrowUpRight className="size-3.5" />
                  </UnderlineAnimation>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="relative min-w-0 overflow-hidden px-4 pb-8 pt-6 md:px-8">
            <div className="s-dots pointer-events-none absolute inset-0 [mask-image:radial-gradient(70%_70%_at_50%_50%,black,transparent)]" />
            <AnimatedTabs
              ariaLabel="Websites"
              value={site.id}
              onValueChange={setActive}
              className="relative mx-auto max-w-xl"
              tabs={sites.map((s) => ({
                id: s.id,
                label: s.label,
                title: s.kind,
                description: "",
                image: s.image,
                imageAlt: `Screenshot of ${s.label}`,
              }))}
            />
          </div>
        </div>
      </div>
    </BlurIn>
  );
}
