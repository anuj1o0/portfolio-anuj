"use client";

import { UnderlineAnimation } from "@/components/wensity/underline-animation";
import type { Site } from "@/data/resume";
import { ArrowUpRight, Lock, Plus, RotateCw } from "lucide-react";
import { Reveal } from "./ui";

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** A browser window; hovering scrolls through the full-page screenshot. */
function StreetView({ site, index }: { site: Site; index: number }) {
  return (
    <Reveal delay={index * 0.08} className="min-w-0">
      <article className="group">
        <a href={site.url} target="_blank" rel="noreferrer" className="sg-card sg-glow block overflow-hidden" aria-label={`Visit ${site.label} (opens in a new tab)`}>
          <div className="flex items-center gap-3 border-b m-hair bg-m-raise px-3.5 py-2.5">
            <span className="flex gap-1.5" aria-hidden>
              <span className="size-2.5 rounded-full bg-[#ff5f57]" />
              <span className="size-2.5 rounded-full bg-[#febc2e]" />
              <span className="size-2.5 rounded-full bg-[#28c840]" />
            </span>
            <span className="flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg bg-m-line/5 px-3 py-1 text-[12.5px] font-semibold text-m-mute">
              <Lock className="size-3 shrink-0" />
              <span className="truncate">{host(site.url)}</span>
            </span>
            <RotateCw className="size-3.5 text-m-mute" aria-hidden />
          </div>
          <div className="relative aspect-[16/10] overflow-hidden bg-m-raise">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, images are pre-sized */}
            <img
              src={site.image}
              alt={`Screenshot of ${site.label}`}
              loading="lazy"
              className="absolute inset-0 size-full object-cover object-top transition-[object-position] duration-[6000ms] ease-in-out group-hover:object-bottom"
            />
            <span className="sg-glass absolute bottom-3 right-3 rounded-full px-3 py-1 text-[12px] font-bold text-m-fg opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              Visit site ↗
            </span>
          </div>
        </a>
        <div className="mt-4 flex flex-col gap-2 px-1 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-2xl font-bold tracking-tight text-m-fg">{site.label}</h3>
              <span className="rounded-full border m-hair px-2 py-0.5 text-[11.5px] font-bold text-m-mute">{site.kind}</span>
            </div>
            <p className="mt-1.5 text-[14.5px] leading-relaxed text-m-mute">{site.description}</p>
          </div>
          <UnderlineAnimation
            href={site.url}
            target="_blank"
            rel="noreferrer"
            variant="slide"
            className="inline-flex shrink-0 items-center self-start sm:mt-1.5 gap-1 text-[13.5px] font-bold text-m-fg"
          >
            {host(site.url)} <ArrowUpRight className="size-3.5" />
          </UnderlineAnimation>
        </div>
      </article>
    </Reveal>
  );
}

export function Websites({ sites }: { sites: Site[] }) {
  return (
    <div className="grid gap-x-8 gap-y-12 lg:grid-cols-2">
      {sites.map((s, i) => (
        <StreetView key={s.id} site={s} index={i} />
      ))}
      <Reveal delay={0.16} className="min-w-0">
        <a
          href="#contact"
          className="group relative flex h-full min-h-[260px] flex-col justify-between overflow-hidden rounded-[22px] border-2 border-dashed border-m-line/20 p-6 transition-colors hover:border-m-violet/60"
        >
          <span className="sg-dots pointer-events-none absolute inset-0 opacity-80" />
          <span className="sg-label relative text-m-mute">Open slot</span>
          <span className="relative">
            <span className="grid size-12 place-items-center rounded-2xl bg-m-violet/12 text-m-violet transition-transform duration-300 group-hover:rotate-90">
              <Plus className="size-6" />
            </span>
            <span className="mt-4 block font-display text-2xl font-bold leading-tight tracking-tight text-m-fg">Your site could go here.</span>
            <span className="mt-2 block text-[14.5px] leading-relaxed text-m-mute">
              I design and build landing pages, product sites and web apps for clients. Tell me about yours.
            </span>
          </span>
        </a>
      </Reveal>
    </div>
  );
}
