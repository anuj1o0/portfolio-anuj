"use client";

import { GitHubIcon } from "@/components/icons";
import { GitHubActivityGrid, type ActivityDay } from "@/components/wensity/github-activity-grid";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { BlurIn } from "./primitives";

/** A year of GitHub contributions, read from GitHub when the site is built. */
export function GitHubActivity({ days, total, user }: { days: ActivityDay[]; total: number; user: string }) {
  const scroller = useRef<HTMLDivElement>(null);
  // On narrow screens, start at the most recent weeks.
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);

  return (
    <BlurIn className="mt-4">
      <div className="bezel">
        <div className="bezel-inner p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-[14px] font-medium text-s-fg">
              <GitHubIcon className="size-4" />
              {total.toLocaleString("en-IN")} contributions in the last year
            </p>
            <a
              href={`https://github.com/${user}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[11px] text-s-mute transition-colors hover:text-[#e8452f]"
            >
              @{user} <ArrowUpRight className="size-3" />
            </a>
          </div>
          <div ref={scroller} className="no-scrollbar mt-4 overflow-x-auto">
            <GitHubActivityGrid days={days} className="min-w-max" />
          </div>
        </div>
      </div>
    </BlurIn>
  );
}
