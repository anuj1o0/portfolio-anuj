"use client";

import type { Project } from "@/data/resume";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { BlurIn, EASE } from "./primitives";
import { ProjectScreen } from "./visuals";

/** A laptop whose lid hinges open when it scrolls into view. */
export function Laptop({ children, open, className }: { children: ReactNode; open: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const shown = open || !!reduce;
  return (
    <div className={cn("relative mx-auto w-[82%] [perspective:1600px]", className)}>
      <motion.div
        style={{ transformOrigin: "50% 100%", transformStyle: "preserve-3d" }}
        initial={false}
        animate={{ rotateX: shown ? 0 : -84 }}
        transition={{ duration: 1.15, ease: [0.2, 0.9, 0.25, 1] }}
      >
        <div className="rounded-b-[3px] rounded-t-[14px] bg-[#0b0b0c] p-[2.2%] pb-[2.8%] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.09),0_-1px_0_rgba(255,255,255,0.05)]">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[4px] bg-[#0b0b0c]">
            <motion.div
              className="absolute inset-0"
              initial={false}
              animate={{ opacity: shown ? 1 : 0, filter: shown ? "brightness(1)" : "brightness(2)" }}
              transition={{ duration: 0.6, delay: shown ? 0.55 : 0 }}
            >
              <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:14px_14px]" />
              {children}
            </motion.div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.07] via-transparent to-transparent" />
            <span className="absolute left-1/2 top-0 h-[3.5%] w-[13%] -translate-x-1/2 rounded-b-[5px] bg-[#0b0b0c]" />
          </div>
        </div>
      </motion.div>
      {/* Deck */}
      <div className="relative -mx-[9%] h-[11px] rounded-b-[12px] rounded-t-[3px] bg-gradient-to-b from-[#e7e7ea] via-[#b4b4ba] to-[#7d7d84] shadow-[0_1px_0_rgba(255,255,255,0.5)_inset]">
        <span className="absolute left-1/2 top-0 h-[5px] w-[15%] -translate-x-1/2 rounded-b-[6px] bg-[#8c8c93]" />
      </div>
      <div className="mx-auto mt-1 h-3 w-[90%] rounded-[50%] bg-black/40 blur-md" />
    </div>
  );
}

function ProjectCard({ p, index, onOpen }: { p: Project; index: number; onOpen: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  return (
    <BlurIn delay={(index % 2) * 0.08} className="h-full min-w-0">
      <button
        ref={ref}
        type="button"
        onClick={onOpen}
        className="bezel group block h-full w-full text-left transition-transform duration-500 hover:-translate-y-1"
        aria-label={`Open case study: ${p.title}`}
      >
        <div className="bezel-inner flex h-full flex-col overflow-hidden">
          <div className="relative overflow-hidden border-b s-hairline px-4 pb-6 pt-10">
            <div className="s-dots pointer-events-none absolute inset-0 [mask-image:radial-gradient(70%_70%_at_50%_40%,black,transparent)]" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-48 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(205,28,24,0.18),transparent)] opacity-60 transition-opacity duration-700 group-hover:opacity-100" />
            <span className="absolute left-4 top-4 font-mono text-[11px] text-s-mute">0{index + 1}</span>
            {p.live && (
              <span className="absolute right-4 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <span className="size-1.5 rounded-full bg-emerald-500" /> Live
              </span>
            )}
            <div className="transition-transform duration-700 ease-out group-hover:scale-[1.03]">
              <Laptop open={inView}>
                <ProjectScreen visual={p.visual} />
              </Laptop>
            </div>
          </div>
          <div className="flex flex-1 flex-col p-5 md:p-6">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#e8452f]">{p.category}</p>
            <h3 className="font-display mt-2 text-[1.6rem] font-bold leading-tight tracking-[-0.03em] text-s-fg">{p.title}</h3>
            <p className="mt-2 text-[14px] leading-relaxed text-s-mute">{p.summary}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {p.stack.slice(0, 4).map((s) => (
                <span key={s} className="rounded-md border s-hairline bg-s-line/[0.03] px-2 py-0.5 text-[12px] text-s-mute">
                  {s}
                </span>
              ))}
            </div>
            <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[14px] font-medium text-s-fg">
              Read case study
              <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </span>
          </div>
        </div>
      </button>
    </BlurIn>
  );
}

function CaseStudy({ p, onClose, onNext }: { p: Project; onClose: () => void; onNext: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[85] flex items-end justify-center sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <button type="button" aria-label="Close case study" onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-md" />
      <motion.article
        role="dialog"
        aria-modal="true"
        aria-label={`${p.title} case study`}
        initial={{ y: 60, opacity: 0, scale: 0.98, filter: "blur(8px)" }}
        animate={{ y: 0, opacity: 1, scale: 1, filter: "blur(0px)" }}
        exit={{ y: 40, opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="bezel relative max-h-[92dvh] w-full max-w-4xl overflow-hidden rounded-b-none sm:rounded-b-[22px]"
      >
        <div className="bezel-inner max-h-[calc(92dvh-8px)] overflow-y-auto rounded-b-none sm:rounded-b-[19px]">
          <div className="sticky top-0 z-10 flex items-center justify-between border-b s-hairline bg-s-panel/85 px-5 py-3 backdrop-blur-xl">
            <p className="font-mono text-[11px] uppercase tracking-wider text-s-mute">Case study</p>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="btn-ghost inline-flex size-8 items-center justify-center rounded-[10px] text-s-fg"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="relative overflow-hidden border-b s-hairline px-5 pb-8 pt-10">
            <div className="s-dots pointer-events-none absolute inset-0 [mask-image:radial-gradient(70%_70%_at_50%_40%,black,transparent)]" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(205,28,24,0.2),transparent)]" />
            <Laptop open className="max-w-xl">
              <ProjectScreen visual={p.visual} />
            </Laptop>
          </div>

          <div className="grid gap-10 p-6 md:grid-cols-[1.6fr_1fr] md:p-8">
            <div className="min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#e8452f]">{p.category}</p>
              <h2 className="font-display mt-2 text-3xl font-bold tracking-[-0.03em] text-s-fg md:text-4xl">{p.title}</h2>
              <p className="mt-4 text-[16px] leading-relaxed text-s-fg/85">{p.summary}</p>

              <h3 className="mt-8 text-[12px] font-semibold uppercase tracking-wider text-s-mute">What I built</h3>
              <ul className="mt-3 space-y-3">
                {p.points.map((pt) => (
                  <li key={pt} className="flex gap-3 text-[15px] leading-relaxed text-s-mute">
                    <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[#e8452f]" />
                    {pt}
                  </li>
                ))}
              </ul>
            </div>

            <aside className="min-w-0 space-y-6">
              {p.facts.length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  {p.facts.map((f) => (
                    <div key={f.label} className="rounded-xl border s-hairline bg-s-line/[0.03] p-3">
                      <p className="font-display text-lg font-bold leading-tight tracking-tight text-s-fg">{f.value}</p>
                      <p className="mt-0.5 text-[11px] text-s-mute">{f.label}</p>
                    </div>
                  ))}
                </div>
              )}
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-wider text-s-mute">Stack</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {p.stack.map((s) => (
                    <span key={s} className="rounded-md border s-hairline bg-s-line/[0.03] px-2 py-1 text-[12px] text-s-fg/85">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                {p.link && (
                  <a
                    href={p.link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-gloss inline-flex h-10 items-center justify-center gap-1.5 rounded-[12px] text-[14px] font-medium"
                  >
                    {p.link.label} <ArrowUpRight className="size-4" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={onNext}
                  className="btn-ghost inline-flex h-10 items-center justify-center gap-1.5 rounded-[12px] text-[14px] font-medium text-s-fg"
                >
                  Next project →
                </button>
              </div>
            </aside>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}

export function ProjectGrid({ projects }: { projects: Project[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const next = useCallback(() => setOpen((o) => ((o ?? 0) + 1) % projects.length), [projects.length]);
  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((p, i) => (
          <ProjectCard key={p.title} p={p} index={i} onOpen={() => setOpen(i)} />
        ))}
      </div>
      <AnimatePresence>{open !== null && <CaseStudy key={open} p={projects[open]} onClose={close} onNext={next} />}</AnimatePresence>
    </>
  );
}
