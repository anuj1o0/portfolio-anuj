"use client";

import { Switch } from "@/components/wensity/switch";
import { TooltipProvider, TooltipRich } from "@/components/wensity/tooltip";
import type { SkillLayer } from "@/data/resume";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Layers } from "lucide-react";
import { useState } from "react";
import { Reveal } from "./ui";

// Where each district sits on the desktop map.
const AREA: Record<string, string> = {
  languages: "md:col-span-2",
  frontend: "md:col-span-2",
  ai: "md:col-span-2",
  backend: "md:col-span-3",
  platform: "md:col-span-3",
};

function Pin({ name, used, color, on, i }: { name: string; used?: string; color: string; on: boolean; i: number }) {
  return (
    <TooltipRich title={name} description={used ? `Used in ${used}` : "Part of my toolkit"} delayDuration={80}>
      <motion.button
        type="button"
        tabIndex={on ? 0 : -1}
        animate={on ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0.25, scale: 0.92, y: 4 }}
        transition={{ duration: 0.35, delay: on ? i * 0.03 : 0 }}
        className="group/pin inline-flex items-center gap-2 rounded-full border m-hair bg-m-panel py-1 pl-1 pr-3 text-[13.5px] font-bold text-m-fg shadow-sm transition-shadow hover:shadow-md"
      >
        <svg viewBox="0 0 24 30" className="h-6 w-5 shrink-0 transition-transform group-hover/pin:-translate-y-0.5" aria-hidden>
          <path d="M12 0C5.4 0 0 5.2 0 11.7 0 20 12 30 12 30s12-10 12-18.3C24 5.2 18.6 0 12 0Z" fill={color} />
          <circle cx="12" cy="11.5" r="4.2" fill="white" />
        </svg>
        {name}
        {used && <span className="size-1.5 rounded-full" style={{ background: color }} aria-hidden />}
      </motion.button>
    </TooltipRich>
  );
}

/** Skills as layers on a map: switch a layer off and its district dims. */
export function SkillLayers({ layers }: { layers: SkillLayer[] }) {
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(layers.map((l) => [l.id, true])));
  const allOn = layers.every((l) => on[l.id]);

  return (
    <Reveal>
      <TooltipProvider delay={80}>
        <div className="m-panel grid overflow-hidden lg:grid-cols-[280px_1fr]">
          <aside className="border-b m-hair p-5 lg:border-b-0 lg:border-r">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2 text-[14px] font-black text-m-fg">
                <Layers className="size-4 text-m-route" /> Map layers
              </p>
              <button
                type="button"
                onClick={() => setOn(Object.fromEntries(layers.map((l) => [l.id, !allOn])))}
                className="text-[12.5px] font-bold text-m-route hover:underline"
              >
                {allOn ? "Hide all" : "Show all"}
              </button>
            </div>
            <div className="mt-4 grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
              {layers.map((l) => (
                <div key={l.id} className="rounded-xl px-2 py-1.5 transition-colors hover:bg-m-line/[0.04]">
                  <Switch
                    checked={on[l.id]}
                    onCheckedChange={(v) => setOn((s) => ({ ...s, [l.id]: v }))}
                    labelPosition="left"
                    switchSize="sm"
                    label={
                      <span className="flex items-center gap-2.5 text-[14px] font-bold text-m-fg">
                        <span className="size-3 rounded-full" style={{ background: l.color }} />
                        {l.label}
                        <span className="text-[12px] font-semibold text-m-mute">{l.skills.length}</span>
                      </span>
                    }
                  />
                </div>
              ))}
            </div>
            <p className="mt-5 text-[12.5px] leading-relaxed text-m-mute">
              Hover a pin to see where I&apos;ve used it. A dot marks tools from my projects and work.
            </p>
          </aside>

          {/* Districts, separated by streets */}
          <div className="grid gap-2.5 bg-m-casing p-2.5 md:grid-flow-dense md:grid-cols-6">
            {layers.map((l) => (
              <section
                key={l.id}
                aria-label={l.label}
                className={cn(
                  "relative min-h-[150px] overflow-hidden rounded-xl bg-m-block p-4 transition-[filter,opacity] duration-500",
                  AREA[l.id],
                  !on[l.id] && "opacity-60 grayscale"
                )}
              >
                <span className="pointer-events-none absolute inset-0 transition-opacity duration-500" style={{ background: l.color, opacity: on[l.id] ? 0.09 : 0 }} />
                <p className="relative m-label font-bold" style={{ color: on[l.id] ? l.color : undefined }}>
                  {l.label}
                </p>
                <div className="relative mt-4 flex flex-wrap gap-2">
                  {l.skills.map((s, i) => (
                    <Pin key={s.name} name={s.name} used={s.used} color={l.color} on={on[l.id]} i={i} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </TooltipProvider>
    </Reveal>
  );
}
