"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/wensity/accordion";
import { Badge } from "@/components/wensity/badge";
import { NumberTicker } from "@/components/wensity/count-up-animation";
import type { Stop } from "@/data/resume";
import { cn } from "@/lib/utils";
import { ArrowUpRight, Briefcase, Code2, Flag, GraduationCap, MapPin } from "lucide-react";
import { Reveal } from "./ui";

const KIND = {
  education: { icon: GraduationCap, label: "Education" },
  work: { icon: Briefcase, label: "Work" },
  freelance: { icon: Code2, label: "Freelance" },
  milestone: { icon: Flag, label: "Milestone" },
} as const;

/** The whole timeline, newest first, as an accordion. */
export function Experience({ stops, isa }: { stops: Stop[]; isa: string[] }) {
  const ordered = [...stops].reverse();
  return (
    <Reveal>
      <div className="relative">
        <span className="sg-fill absolute bottom-6 left-[27px] top-6 hidden w-px opacity-50 sm:block" aria-hidden />
        <Accordion type="single" variant="separated" defaultValue={ordered[0].id} collapsible className="space-y-3">
          {ordered.map((s) => {
            const K = KIND[s.kind];
            return (
              <AccordionItem key={s.id} value={s.id} className={cn("relative overflow-hidden", s.here && "sg-card sg-lit")}>
                <AccordionTrigger className="gap-4">
                  <span className="flex min-w-0 flex-1 items-center gap-4 text-left">
                    <span className={cn("relative grid size-11 shrink-0 place-items-center rounded-2xl", s.here ? "sg-fill text-white" : "bg-m-raise text-m-fg")}>
                      <K.icon className="size-[18px]" />
                    </span>
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-mono text-[12px] text-m-mute">{s.date}</span>
                        {s.here && (
                          <Badge variant="success" size="sm" radius="pill" pulseDot>
                            Current
                          </Badge>
                        )}
                      </span>
                      <span className="mt-0.5 block font-display text-[1.2rem] font-bold leading-tight tracking-tight text-m-fg sm:text-[1.35rem]">{s.place}</span>
                      <span className="block truncate text-[14px] text-m-mute">{s.title}</span>
                    </span>
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="pb-2 sm:pl-[60px]">
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-m-mute">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3" /> {s.location}
                      </span>
                      <span>{K.label}</span>
                    </p>
                    <p className="mt-3 text-[15px] leading-relaxed text-m-fg/85">{s.summary}</p>

                    {s.stat && (
                      <p className="mt-4 flex items-baseline gap-2">
                        <span className="sg-ink font-display text-5xl font-bold tracking-tight">
                          <NumberTicker value={s.stat.value} format={{ minimumFractionDigits: s.stat.decimals ?? 0, maximumFractionDigits: s.stat.decimals ?? 0 }} />
                        </span>
                        <span className="text-[14px] font-semibold text-m-mute">{s.stat.label}</span>
                      </p>
                    )}

                    {s.points && (
                      <ul className="mt-4 grid gap-3 md:grid-cols-2">
                        {s.points.map((p) => (
                          <li key={p.text} className="rounded-2xl border m-hair bg-m-raise/60 p-4 text-[14px] leading-relaxed text-m-mute">
                            {p.label && <span className="mb-1 block font-semibold text-m-fg">{p.label}</span>}
                            {p.text}
                          </li>
                        ))}
                      </ul>
                    )}

                    {s.here && (
                      <div className="mt-4 flex items-center gap-3 rounded-2xl border m-hair p-3">
                        <div className="flex -space-x-1.5">
                          {isa.map((c) => (
                            <span key={c} className="grid size-9 place-items-center rounded-full border-[3.5px] border-[#e5484d] bg-white text-[11px] font-black text-[#111]">
                              {c}
                            </span>
                          ))}
                        </div>
                        <p className="text-[12.5px] leading-snug text-m-mute">
                          <span className="font-semibold text-m-fg">ISA speed limit specs</span> for {isa.length} countries, with vehicle-type fallbacks.
                        </p>
                      </div>
                    )}

                    {(s.tags || s.href) && (
                      <div className="mt-4 flex flex-wrap items-center gap-1.5">
                        {s.tags?.map((t) => (
                          <Badge key={t} variant="neutral" size="sm">
                            {t}
                          </Badge>
                        ))}
                        {s.href && (
                          <a href={s.href} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-1 text-[13px] font-semibold text-m-fg hover:text-m-violet">
                            Visit <ArrowUpRight className="size-3.5" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      </div>
    </Reveal>
  );
}
