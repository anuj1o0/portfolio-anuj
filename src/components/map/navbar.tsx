"use client";

import { BrandIcon } from "@/components/icons";
import { HamburgerMenu } from "@/components/wensity/animated-hamburger-menu";
import { Kbd } from "@/components/wensity/kbd";
import type { Social } from "@/data/resume";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Copy, CornerDownLeft, FileText, MapPin, Moon, Navigation, Search, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { notify } from "./toast";

export const STOPS = [
  { id: "about", label: "Start" },
  { id: "work", label: "Projects" },
  { id: "websites", label: "Websites" },
  { id: "journey", label: "Journey" },
  { id: "skills", label: "Skills" },
  { id: "achievements", label: "Signs" },
  { id: "contact", label: "Contact" },
];

const useMounted = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

function useActiveStop() {
  const [active, setActive] = useState("about");
  useEffect(() => {
    const els = STOPS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: [0, 0.2, 0.6] }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

export function Logo() {
  return (
    <span className="grid size-9 place-items-center rounded-xl bg-m-route text-white shadow-[0_6px_18px_-6px_rgb(var(--m-route)/0.8)] dark:text-[#04121c]">
      <Navigation className="size-[18px] rotate-45 fill-current" />
    </span>
  );
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const dark = !mounted || resolvedTheme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? "Switch to the day map" : "Switch to the night map"}
      className="relative grid size-9 place-items-center overflow-hidden rounded-full text-m-fg transition-colors hover:bg-m-line/5"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={dark ? "moon" : "sun"} initial={{ y: 14, opacity: 0, rotate: -40 }} animate={{ y: 0, opacity: 1, rotate: 0 }} exit={{ y: -14, opacity: 0, rotate: 40 }} transition={{ duration: 0.25 }}>
          {dark ? <Moon className="size-[17px]" /> : <Sun className="size-[17px]" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

type Item = { id: string; group: string; label: string; hint: string; icon: React.ReactNode; run: () => void };

/** "Where to?" search: jump to any section or run a quick action. */
function WhereTo({ open, onClose, items }: { open: boolean; onClose: () => void; items: Item[] }) {
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  const input = useRef<HTMLInputElement>(null);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQ("");
      setIdx(0);
    }
  }
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? items.filter((i) => `${i.label} ${i.hint} ${i.group}`.toLowerCase().includes(t)) : items;
  }, [q, items]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => input.current?.focus(), 40);
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(t);
      document.body.style.overflow = "";
    };
  }, [open]);

  const run = (item?: Item) => {
    if (!item) return;
    onClose();
    item.run();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[95] flex items-start justify-center px-4 pt-[12vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" aria-label="Close search" className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Where to?"
            initial={{ y: -16, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -10, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 32 }}
            className="m-panel relative w-full max-w-lg overflow-hidden"
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setIdx((i) => Math.min(results.length - 1, i + 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setIdx((i) => Math.max(0, i - 1));
              }
              if (e.key === "Enter") run(results[idx]);
            }}
          >
            <div className="flex items-center gap-3 border-b m-hair px-4">
              <Search className="size-[18px] text-m-route" />
              <input
                ref={input}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setIdx(0);
                }}
                placeholder="Where to?"
                aria-label="Search sections and actions"
                className="h-14 flex-1 bg-transparent text-[17px] font-semibold text-m-fg outline-none placeholder:text-m-mute/70"
              />
              <Kbd size="sm">Esc</Kbd>
            </div>
            <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox" aria-label="Results">
              {results.length === 0 && <li className="px-3 py-6 text-center text-[14px] text-m-mute">No route found.</li>}
              {results.map((item, i) => (
                <li key={item.id} role="option" aria-selected={i === idx}>
                  <button
                    type="button"
                    onMouseEnter={() => setIdx(i)}
                    onClick={() => run(item)}
                    className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left", i === idx ? "bg-m-route/12 text-m-fg" : "text-m-fg/85")}
                  >
                    <span className={cn("grid size-8 place-items-center rounded-lg", i === idx ? "bg-m-route text-white dark:text-[#04121c]" : "bg-m-line/5 text-m-mute")}>{item.icon}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14.5px] font-semibold">{item.label}</span>
                      <span className="block truncate text-[12px] text-m-mute">{item.hint}</span>
                    </span>
                    {i === idx && <CornerDownLeft className="size-4 text-m-mute" />}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function NavBar({ name, email, resume, socials }: { name: string; email: string; resume: string; socials: Social[] }) {
  const active = useActiveStop();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });
  const [search, setSearch] = useState(false);
  const [menu, setMenu] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const close = useCallback(() => setSearch(false), []);
  const activeIdx = STOPS.findIndex((s) => s.id === active);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.closest("input, textarea") || e.target.isContentEditable);
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setSearch((s) => !s);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  const items: Item[] = [
    ...STOPS.map((s, i) => ({
      id: s.id,
      group: "Go to",
      label: s.label,
      hint: `Stop ${i + 1} of ${STOPS.length}`,
      icon: <MapPin className="size-4" />,
      run: () => go(s.id),
    })),
    {
      id: "copy",
      group: "Actions",
      label: "Copy email address",
      hint: email,
      icon: <Copy className="size-4" />,
      run: () => navigator.clipboard?.writeText(email).then(() => notify("Email copied")),
    },
    { id: "resume", group: "Actions", label: "Open resume", hint: "PDF", icon: <FileText className="size-4" />, run: () => window.open(resume, "_blank") },
    {
      id: "theme",
      group: "Actions",
      label: resolvedTheme === "dark" ? "Switch to the day map" : "Switch to the night map",
      hint: "Theme",
      icon: resolvedTheme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />,
      run: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
    },
    ...socials.map((s) => ({
      id: s.name,
      group: "Profiles",
      label: s.name,
      hint: `@${s.handle}`,
      icon: <BrandIcon name={s.name} className="size-4" />,
      run: () => window.open(s.url, "_blank", "noopener"),
    })),
  ];

  return (
    <>
      <header className="fixed inset-x-0 top-3 z-[80] px-3 md:px-5">
        <nav aria-label="Sections" className="m-glass relative mx-auto flex h-14 max-w-[1400px] items-center gap-2 rounded-2xl pl-2.5 pr-2">
          <a href="#about" className="flex shrink-0 items-center gap-2.5 pr-2" aria-label={`${name}, back to start`}>
            <Logo />
            <span className="hidden whitespace-nowrap font-display text-[15px] font-extrabold tracking-tight text-m-fg sm:block lg:hidden xl:block">{name}</span>
          </a>

          {/* Route with a stop per section */}
          <ol className="relative mx-auto hidden items-center lg:flex">
            <span className="absolute -bottom-[7px] left-4 right-4 h-[3px] rounded-full bg-m-line/10" aria-hidden />
            <motion.span
              className="absolute -bottom-[7px] left-4 right-4 h-[3px] origin-left rounded-full bg-m-route"
              style={{ scaleX: progress }}
              aria-hidden
            />
            {STOPS.map((s, i) => (
              <li key={s.id} className="relative">
                <a
                  href={`#${s.id}`}
                  aria-current={active === s.id ? "location" : undefined}
                  className={cn(
                    "group relative flex items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors",
                    active === s.id ? "text-m-fg" : "text-m-mute hover:text-m-fg"
                  )}
                >
                  {active === s.id && (
                    <motion.span layoutId="stop-pill" className="absolute inset-0 rounded-full border m-hair bg-m-panel" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                  )}
                  <span
                    className={cn(
                      "relative size-2.5 rounded-full border-2 transition-colors",
                      i <= activeIdx ? "border-m-route bg-m-route" : "border-m-mute/50 bg-m-panel"
                    )}
                  />
                  <span className="relative">{s.label}</span>
                </a>
              </li>
            ))}
          </ol>

          <div className="ml-auto flex items-center gap-1 lg:ml-0">
            <button
              type="button"
              onClick={() => setSearch(true)}
              className="m-ghost hidden h-9 items-center gap-2 whitespace-nowrap rounded-full pl-3 pr-1.5 text-[13px] font-semibold text-m-mute sm:flex"
            >
              <Search className="size-4" /> <span className="lg:hidden xl:inline">Where to?</span>
              <Kbd size="sm" keys={["⌘", "K"]} />
            </button>
            <button type="button" onClick={() => setSearch(true)} aria-label="Search" className="grid size-9 place-items-center rounded-full text-m-fg hover:bg-m-line/5 sm:hidden">
              <Search className="size-[17px]" />
            </button>
            <ThemeToggle />
            <span className="text-m-fg lg:hidden">
              <HamburgerMenu variant="squeeze" size={20} open={menu} onOpenChange={setMenu} aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} />
            </span>
          </div>

          {/* Thin progress under the bar on smaller screens */}
          <motion.span className="absolute inset-x-4 bottom-0 h-[2px] origin-left rounded-full bg-m-route lg:hidden" style={{ scaleX: progress }} aria-hidden />
        </nav>

        <AnimatePresence>
          {menu && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="m-panel mx-auto mt-2 max-w-[1400px] p-2 lg:hidden"
            >
              <ol className="grid grid-cols-2 gap-1 sm:grid-cols-4">
                {STOPS.map((s, i) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      onClick={() => setMenu(false)}
                      className={cn("flex items-center gap-2.5 rounded-xl px-3 py-3 text-[15px] font-semibold", active === s.id ? "bg-m-route/12 text-m-fg" : "text-m-mute")}
                    >
                      <span className="font-mono text-[11px] text-m-route">{String(i + 1).padStart(2, "0")}</span>
                      {s.label}
                    </a>
                  </li>
                ))}
              </ol>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <WhereTo open={search} onClose={close} items={items} />
    </>
  );
}
