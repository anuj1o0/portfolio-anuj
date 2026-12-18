"use client";

import type { Project } from "@/data/resume";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Navigation, Share2 } from "lucide-react";
import { useState } from "react";
import { notify } from "./toast";
import { EASE, Reveal } from "./ui";
import { ProjectScreen } from "./visuals";

/** A project as a place card from a maps app: lettered pin, quick facts, actions. */
function PlaceCard({ p, letter, index }: { p: Project; letter: string; index: number }) {
  const [open, setOpen] = useState(false);
  const id = `place-${letter}`;

  const share = async () => {
    const url = p.link?.href ?? window.location.href;
    await navigator.clipboard?.writeText(url);
    notify("Link copied");
  };

  return (
    <Reveal delay={index * 0.08} className="min-w-0">
      <article className="m-panel group flex h-full flex-col overflow-hidden">
        <div className="relative aspect-[16/10] overflow-hidden bg-[#0b0f16]">
          <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.04]">
            <ProjectScreen visual={p.visual} />
          </div>
          <span className="absolute left-3 top-3 flex items-center gap-2">
            <span className="relative grid size-9 place-items-center">
              <svg viewBox="0 0 24 30" className="absolute inset-0 size-full drop-shadow-md" aria-hidden>
                <path d="M12 0C5.4 0 0 5.2 0 11.7 0 20 12 30 12 30s12-10 12-18.3C24 5.2 18.6 0 12 0Z" className="fill-m-route" />
              </svg>
              <span className="relative -mt-1.5 text-[13px] font-black text-white dark:text-[#04121c]">{letter}</span>
            </span>
          </span>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <p className="m-label text-m-mute">{p.category}</p>
          <h3 className="mt-2 font-display text-[1.75rem] font-black leading-tight tracking-[-0.03em] text-m-fg">{p.title}</h3>
          <p className="mt-2 text-[14.5px] leading-relaxed text-m-mute">{p.summary}</p>

          <dl className="mt-4 flex flex-wrap gap-2">
            {p.facts.map((f) => (
              <div key={f.label} className="rounded-xl bg-m-route/10 px-3 py-1.5">
                <dt className="sr-only">{f.label}</dt>
                <dd className="text-[13px] font-bold text-m-fg">
                  {f.value} <span className="font-medium text-m-mute">· {f.label}</span>
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-auto flex items-center gap-2 pt-5">
            {p.link && (
              <a href={p.link.href} target="_blank" rel="noreferrer" className="m-go inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[13.5px] font-bold">
                <Navigation className="size-3.5 fill-current" /> {p.link.label}
              </a>
            )}
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls={id}
              className="m-ghost inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[13.5px] font-bold text-m-fg"
            >
              Details <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
            </button>
            <button type="button" onClick={share} aria-label={`Copy link to ${p.title}`} className="m-ghost ml-auto grid size-10 place-items-center rounded-full text-m-fg">
              <Share2 className="size-4" />
            </button>
          </div>

          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                id={id}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="overflow-hidden"
              >
                <ul className="mt-5 space-y-2.5 border-t m-hair pt-5">
                  {p.points.map((pt) => (
                    <li key={pt} className="flex gap-2.5 text-[14px] leading-relaxed text-m-mute">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-m-route" />
                      {pt}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {p.stack.map((s) => (
                    <span key={s} className="rounded-lg border m-hair px-2 py-0.5 text-[12px] font-semibold text-m-fg/80">
                      {s}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </article>
    </Reveal>
  );
}

export function Places({ projects }: { projects: Project[] }) {
  return (
    <div className="mt-6 grid gap-5 md:grid-cols-3">
      {projects.map((p, i) => (
        <PlaceCard key={p.title} p={p} letter={String.fromCharCode(66 + i)} index={i} />
      ))}
    </div>
  );
}
