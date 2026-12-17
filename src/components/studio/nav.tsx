"use client";

import { Kbd } from "@/components/wensity/kbd";
import type { Social } from "@/data/resume";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useRef, useState } from "react";
import { notify } from "./island";
import { EASE } from "./primitives";

export const SECTIONS = [
  { id: "about", label: "About" },
  { id: "work", label: "Projects" },
  { id: "websites", label: "Websites" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "achievements", label: "Achievements" },
  { id: "contact", label: "Contact" },
] as const;

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("tile-red inline-flex size-8 items-center justify-center rounded-[10px] text-white", className)} aria-hidden>
      <svg viewBox="0 0 20 20" className="emboss size-4" fill="none">
        <path d="M4 16 10 4l6 12M6.6 11h6.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/** Which section sits in the middle band of the viewport. */
export function useActiveSection() {
  const [active, setActive] = useState<string>("about");
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

export async function copyText(text: string, message: string) {
  try {
    await navigator.clipboard.writeText(text);
    notify(message);
  } catch {
    window.location.href = `mailto:${text}`;
  }
}

type Command = { id: string; label: string; hint: string; group: string; run: () => void };

export function CommandMenu({
  open,
  onClose,
  socials,
  email,
  resume,
}: {
  open: boolean;
  onClose: () => void;
  socials: Social[];
  email: string;
  resume: string;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQ("");
      setIdx(0);
    }
  }

  const commands = useMemo<Command[]>(() => {
    const go = (id: string) => () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    return [
      ...SECTIONS.map((s) => ({ id: s.id, label: s.label, hint: "Section", group: "Jump to", run: go(s.id) })),
      ...socials.map((s) => ({
        id: s.name,
        label: `Open ${s.name}`,
        hint: s.url.replace(/^https?:\/\/(www\.)?/, ""),
        group: "Profiles",
        run: () => window.open(s.url, "_blank", "noopener"),
      })),
      { id: "copy", label: "Copy email address", hint: email, group: "Actions", run: () => copyText(email, "Email copied") },
      { id: "resume", label: "Open resume", hint: "PDF", group: "Actions", run: () => window.open(resume, "_blank", "noopener") },
      {
        id: "theme",
        label: `Switch to ${resolvedTheme === "dark" ? "light" : "dark"} theme`,
        hint: "Appearance",
        group: "Actions",
        run: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
      },
    ];
  }, [socials, email, resume, resolvedTheme, setTheme]);

  const filtered = commands.filter((c) => (c.label + " " + c.hint).toLowerCase().includes(q.toLowerCase()));

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(t);
  }, [open]);

  const runAt = (i: number) => {
    const c = filtered[i];
    if (!c) return;
    c.run();
    onClose();
  };

  let lastGroup = "";
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[14vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button type="button" aria-label="Close command menu" className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command menu"
            className="bezel relative w-full max-w-lg"
            initial={{ y: 12, scale: 0.97, opacity: 0, filter: "blur(6px)" }}
            animate={{ y: 0, scale: 1, opacity: 1, filter: "blur(0px)" }}
            exit={{ y: 8, scale: 0.98, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <div className="bezel-inner overflow-hidden">
              <div className="flex items-center gap-3 border-b s-hairline px-4">
                <Search className="size-4 text-s-mute" strokeWidth={1.8} />
                <input
                  ref={inputRef}
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setIdx(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      setIdx((i) => Math.min(i + 1, filtered.length - 1));
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      setIdx((i) => Math.max(i - 1, 0));
                    } else if (e.key === "Enter") {
                      e.preventDefault();
                      runAt(idx);
                    } else if (e.key === "Escape") onClose();
                  }}
                  placeholder="Jump to a section, open a profile…"
                  aria-label="Search commands"
                  className="h-12 flex-1 bg-transparent text-[15px] text-s-fg outline-none placeholder:text-s-mute/70"
                />
                <Kbd size="sm">Esc</Kbd>
              </div>
              <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox" aria-label="Commands">
                {filtered.length === 0 && <li className="px-3 py-8 text-center text-sm text-s-mute">No results for “{q}”</li>}
                {filtered.map((c, i) => {
                  const showGroup = c.group !== lastGroup;
                  lastGroup = c.group;
                  return (
                    <li key={c.id}>
                      {showGroup && <p className="px-3 pb-1 pt-3 text-[11px] font-medium uppercase tracking-wider text-s-mute/70">{c.group}</p>}
                      <button
                        type="button"
                        role="option"
                        aria-selected={i === idx}
                        onMouseEnter={() => setIdx(i)}
                        onClick={() => runAt(i)}
                        className={cn(
                          "flex w-full items-center justify-between gap-4 rounded-xl px-3 py-2.5 text-left text-[14px] transition-colors",
                          i === idx ? "bg-s-line/[0.07] text-s-fg" : "text-s-fg/85"
                        )}
                      >
                        <span>{c.label}</span>
                        <span className="truncate font-mono text-[11px] text-s-mute">{c.hint}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="flex items-center gap-3 border-t s-hairline px-4 py-2.5 text-[11px] text-s-mute">
                <span className="inline-flex items-center gap-1.5">
                  <Kbd size="sm">↑</Kbd>
                  <Kbd size="sm">↓</Kbd> to move
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Kbd size="sm">↵</Kbd> to select
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
