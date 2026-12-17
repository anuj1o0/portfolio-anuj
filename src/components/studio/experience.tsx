"use client";

import type { Role } from "@/data/resume";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, MapPin } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { BlurIn, EASE } from "./primitives";

const keyOf = (r: Role) => `${r.company}-${r.start}`;
const short = (d: string) =>
  d.replace(/^(January|February|March|April|May|June|July|August|September|October|November|December)/, (m) => m.slice(0, 3));

const GROUPS: { id: Role["group"]; label: string }[] = [
  { id: "engineering", label: "Engineering" },
  { id: "freelance", label: "Freelance" },
];

/** Company story tabs: pick a role on the left, read its story on the right. */
export function ExperienceStory({ roles }: { roles: Role[] }) {
  const ordered = GROUPS.flatMap((g) => roles.filter((r) => r.group === g.id));
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const role = ordered[active];

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const next = (active + keys[e.key] + ordered.length) % ordered.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <BlurIn>
      <div className="bezel">
        <div className="bezel-inner grid grid-cols-1 overflow-hidden lg:grid-cols-[290px_1fr]">
          <div className="min-w-0 border-b s-hairline bg-s-shell/50 p-2 lg:border-b-0 lg:border-r">
            <div
              className="no-scrollbar flex gap-1 overflow-x-auto lg:block lg:space-y-1 lg:overflow-visible"
              role="tablist"
              aria-label="Roles"
              aria-orientation="vertical"
              onKeyDown={onKeyDown}
            >
              {GROUPS.map((g) => (
                <div key={g.id} className="contents">
                  <p className="hidden px-3 pb-1 pt-3 text-[11px] font-medium uppercase tracking-wider text-s-mute/70 lg:block">{g.label}</p>
                  {ordered.map((r, i) =>
                    r.group !== g.id ? null : (
                      <button
                        key={keyOf(r)}
                        ref={(el) => {
                          tabRefs.current[i] = el;
                        }}
                        type="button"
                        role="tab"
                        id={`role-tab-${i}`}
                        aria-selected={i === active}
                        aria-controls="role-panel"
                        tabIndex={i === active ? 0 : -1}
                        onClick={() => setActive(i)}
                        className={cn(
                          "group relative flex w-[230px] shrink-0 items-center gap-3 rounded-2xl px-3 py-3 text-left transition-colors lg:w-full",
                          i === active ? "text-s-fg" : "text-s-mute hover:text-s-fg"
                        )}
                      >
                        {i === active && (
                          <motion.span
                            layoutId="exp-tab"
                            className="absolute inset-0 rounded-2xl border s-hairline bg-s-panel"
                            transition={{ duration: 0.45, ease: EASE }}
                          />
                        )}
                        <span
                          className={cn(
                            "relative flex size-10 shrink-0 items-center justify-center rounded-xl font-mono text-[10px] font-bold",
                            i === active ? "tile-red text-white" : "border s-hairline bg-s-line/[0.04] text-s-fg/80"
                          )}
                          aria-hidden
                        >
                          {r.monogram}
                        </span>
                        <span className="relative min-w-0">
                          <span className="block truncate text-[14px] font-semibold">{r.company}</span>
                          <span className="block truncate text-[12px] text-s-fg/70">{r.title}</span>
                          <span className="block truncate font-mono text-[11px] text-s-mute">
                            {short(r.timeline ? r.timeline[r.timeline.length - 1].dates.split(" — ")[0] : r.start)} — {short(r.end)}
                          </span>
                        </span>
                      </button>
                    )
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="relative min-h-[440px] min-w-0 p-6 md:p-9" role="tabpanel" id="role-panel" aria-labelledby={`role-tab-${active}`}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={keyOf(role)}
                initial={{ opacity: 0, y: 12, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-s-mute">
                  <span>
                    {role.start} — {role.end}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3" /> {role.location}
                  </span>
                </div>
                <h3 className="font-display mt-3 text-[1.9rem] font-bold leading-[1.1] tracking-[-0.03em] text-s-fg md:text-[2.3rem]">{role.title}</h3>
                <p className="mt-1 text-[15px] text-s-fg/75">{role.company}</p>

                {role.timeline && (
                  <ol className="mt-5 space-y-2 border-l s-hairline pl-4">
                    {role.timeline.map((t, k) => (
                      <li key={t.title} className="relative text-[13px]">
                        <span
                          className={cn(
                            "absolute -left-[21px] top-1.5 size-2.5 rounded-full border-2 border-s-panel",
                            k === 0 ? "bg-[#e8452f]" : "bg-s-mute/60"
                          )}
                        />
                        <span className={k === 0 ? "font-semibold text-s-fg" : "text-s-fg/75"}>{t.title}</span>
                        <span className="ml-2 font-mono text-[11px] text-s-mute">{t.dates}</span>
                      </li>
                    ))}
                  </ol>
                )}

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {role.highlights.map((h) => (
                    <span key={h} className="rounded-md bg-[#cd1c18]/10 px-2 py-1 text-[12px] font-medium text-[#d1301f] dark:text-[#e8452f]">
                      {h}
                    </span>
                  ))}
                </div>

                <ul className="mt-6 space-y-3.5">
                  {role.points.map((pt, k) => (
                    <motion.li
                      key={pt.text}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.08 + k * 0.05, duration: 0.35 }}
                      className="flex gap-3 text-[15px] leading-relaxed text-s-mute"
                    >
                      <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[#e8452f]" />
                      <span>
                        {pt.label && <span className="block font-semibold text-s-fg">{pt.label}</span>}
                        {pt.text}
                      </span>
                    </motion.li>
                  ))}
                </ul>

                {role.href && (
                <a
                  href={role.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-7 inline-flex items-center gap-1.5 text-[14px] font-medium text-s-fg transition-colors hover:text-[#e8452f]"
                >
                  Visit {role.company} <ArrowUpRight className="size-4" />
                </a>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </BlurIn>
  );
}
