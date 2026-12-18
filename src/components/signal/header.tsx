"use client";

import { BrandIcon } from "@/components/icons";
import { CommandDialog, type CommandGroup } from "@/components/wensity/command";
import { GooeyNavigationMenu } from "@/components/wensity/gooey-navigation-menu";
import { Kbd } from "@/components/wensity/kbd";
import type { Social } from "@/data/resume";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Briefcase, Copy, FileText, FolderGit2, Home, Layers, Mail, Moon, Search, Sun, Trophy } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useNotify } from "./toasts";

export const NAV = [
  { id: "about", label: "About", icon: Home },
  { id: "work", label: "Work", icon: FolderGit2 },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "skills", label: "Skills", icon: Layers },
  { id: "achievements", label: "Wins", icon: Trophy },
  { id: "contact", label: "Contact", icon: Mail },
];

const useMounted = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

function useActive() {
  const [active, setActive] = useState("about");
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.45;
      let id = "about";
      for (const n of NAV) {
        if (n.id === "about") continue;
        const el = document.getElementById(n.id);
        if (el && el.getBoundingClientRect().top <= line) id = n.id;
      }
      setActive(id);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return active;
}

export function Mark({ className }: { className?: string }) {
  return (
    <span className={cn("sg-fill relative grid size-9 place-items-center rounded-[11px] text-[15px] font-black text-white shadow-[0_8px_24px_-8px_rgb(var(--m-violet)/0.7)]", className)}>
      <span className="font-display">A</span>
      <span className="absolute inset-0 rounded-[11px] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]" />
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
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      className="grid size-9 place-items-center overflow-hidden rounded-full text-m-fg transition-colors hover:bg-m-line/5"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={dark ? "moon" : "sun"} initial={{ y: 14, opacity: 0, rotate: -45 }} animate={{ y: 0, opacity: 1, rotate: 0 }} exit={{ y: -14, opacity: 0, rotate: 45 }} transition={{ duration: 0.22 }}>
          {dark ? <Moon className="size-[17px]" /> : <Sun className="size-[17px]" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export function Header({ name, email, resume, socials }: { name: string; email: string; resume: string; socials: Social[] }) {
  const active = useActive();
  const [open, setOpen] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const notify = useNotify();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  const groups: CommandGroup[] = [
    {
      heading: "Jump to",
      items: NAV.map((n) => ({ id: n.id, label: n.label, icon: <n.icon className="size-4" />, onSelect: () => go(n.id) })),
    },
    {
      heading: "Actions",
      items: [
        {
          id: "copy-email",
          label: "Copy email address",
          description: email,
          icon: <Copy className="size-4" />,
          keywords: ["mail", "contact"],
          onSelect: () => navigator.clipboard?.writeText(email).then(() => notify("Email copied", email)),
        },
        { id: "resume", label: "Open resume", description: "PDF", icon: <FileText className="size-4" />, onSelect: () => window.open(resume, "_blank") },
        {
          id: "theme",
          label: resolvedTheme === "dark" ? "Switch to light theme" : "Switch to dark theme",
          icon: resolvedTheme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />,
          onSelect: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
        },
      ],
    },
    {
      heading: "Profiles",
      items: socials.map((s) => ({
        id: s.name,
        label: s.name,
        description: `@${s.handle}`,
        icon: <BrandIcon name={s.name} className="size-4" />,
        onSelect: () => window.open(s.url, "_blank", "noopener"),
      })),
    },
  ];

  return (
    <>
      <header className="fixed inset-x-0 top-3 z-[80] px-3 md:px-5">
        <nav aria-label="Main" className="sg-glass relative mx-auto flex h-14 max-w-6xl items-center gap-2 overflow-hidden rounded-[20px] pl-2.5 pr-2">
          <a href="#about" className="flex items-center gap-2.5 pr-2" aria-label={`${name}, back to top`}>
            <Mark />
            <span className="hidden font-display text-[16px] font-bold tracking-tight text-m-fg sm:block">{name}</span>
          </a>

          <ul className="mx-auto hidden items-center gap-0.5 md:flex">
            {NAV.slice(1).map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  aria-current={active === n.id ? "true" : undefined}
                  className={cn("relative rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors", active === n.id ? "text-m-fg" : "text-m-mute hover:text-m-fg")}
                >
                  {active === n.id && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-m-line/[0.07]" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  <span className="relative">{n.label}</span>
                </a>
              </li>
            ))}
          </ul>

          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <button type="button" onClick={() => setOpen(true)} className="sg-ghost flex h-9 items-center gap-2 whitespace-nowrap rounded-full px-2.5 text-[13px] sm:pl-3 sm:pr-1.5 font-medium text-m-mute">
              <Search className="size-4" />
              <span className="hidden sm:inline">Search</span>
              <span className="hidden sm:inline-flex">
                <Kbd size="sm" keys={["⌘", "K"]} />
              </span>
            </button>
            <ThemeToggle />
          </div>

          <motion.span className="sg-fill absolute inset-x-0 bottom-0 h-[2px] origin-left" style={{ scaleX: progress }} aria-hidden />
        </nav>
      </header>

      {/* Mobile navigation: a gooey menu in the corner */}
      <div className="pointer-events-none fixed bottom-3 left-1/2 z-[80] -translate-x-1/2 translate-y-[calc(50%-34px)] md:hidden [&_button]:pointer-events-auto">
        <GooeyNavigationMenu
          direction="up"
          radius={112}
          size={56}
          items={NAV.slice(1).map((n) => ({ id: n.id, label: n.label, icon: <n.icon className="size-5" />, onSelect: () => go(n.id) }))}
          blobClassName="sg-fill"
          iconClassName="text-white"
        />
      </div>

      <CommandDialog open={open} onOpenChange={setOpen} groups={groups} placeholder="Search sections, actions and profiles…" closeOnSelect aria-label="Command menu" />
    </>
  );
}
