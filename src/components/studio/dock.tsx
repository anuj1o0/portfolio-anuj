"use client";

import { BrandIcon } from "@/components/icons";
import type { Social } from "@/data/resume";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, type MotionValue } from "framer-motion";
import { Award, Briefcase, Code2, LayoutGrid, Mail, Monitor, Moon, Search, Sun, UserRound } from "lucide-react";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { CommandMenu, Logo, useActiveSection } from "./nav";

type Item = {
  key: string;
  label: string;
  icon: ReactNode;
  href?: string;
  external?: boolean;
  onClick?: () => void;
  section?: string;
  className?: string;
};

const subscribeNoop = () => () => {};
/** True once hydrated on the client, so theme-dependent icons don't mismatch. */
function useMounted() {
  return useSyncExternalStore(subscribeNoop, () => true, () => false);
}

function DockIcon({ item, mouseX, active }: { item: Item; mouseX: MotionValue<number>; active: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(false);
  const distance = useTransform(mouseX, (x) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return 999;
    return x - (r.left + r.width / 2);
  });
  const size = useSpring(useTransform(distance, [-130, 0, 130], [40, 60, 40]), { mass: 0.1, stiffness: 180, damping: 14 });
  const iconScale = useTransform(size, [40, 60], [1, 1.3]);

  const inner = (
    <motion.div
      ref={ref}
      style={{ width: size, height: size }}
      className={cn(
        "relative flex items-center justify-center rounded-[13px] transition-colors duration-300",
        active
          ? "tile-red text-white"
          : "bg-gradient-to-b from-s-line/[0.10] to-s-line/[0.04] text-s-fg/85 shadow-[inset_0_0_0_1px_rgb(var(--s-line)/0.09),inset_0_1px_0_rgb(var(--s-line)/0.08)]"
      )}
    >
      <motion.span style={{ scale: iconScale }} className={cn("flex", active && "emboss")}>
        {item.icon}
      </motion.span>
      <AnimatePresence>
        {hover && (
          <motion.span
            initial={{ opacity: 0, y: 6, x: "-50%", filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, x: "-50%", filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 4, x: "-50%" }}
            transition={{ duration: 0.18 }}
            className="pointer-events-none absolute -top-10 left-1/2 whitespace-nowrap rounded-lg border s-hairline bg-s-panel px-2.5 py-1 text-[12px] font-medium text-s-fg shadow-lg"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>
      {active && <span className="absolute -bottom-[7px] left-1/2 size-1 -translate-x-1/2 rounded-full bg-s-fg/70" />}
    </motion.div>
  );

  const common = {
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    onFocus: () => setHover(true),
    onBlur: () => setHover(false),
    "aria-label": item.label,
    className: cn("flex items-end rounded-[13px] outline-none focus-visible:ring-2 focus-visible:ring-[#e8452f]", item.className),
  };

  if (item.href)
    return (
      <a
        href={item.href}
        {...(item.external ? { target: "_blank", rel: "noreferrer" } : {})}
        {...common}
        aria-current={active ? "true" : undefined}
      >
        {inner}
      </a>
    );
  return (
    <button type="button" onClick={item.onClick} {...common}>
      {inner}
    </button>
  );
}

function Sep({ className }: { className?: string }) {
  return <span className={cn("mx-0.5 h-8 w-px self-center bg-s-line/10", className)} aria-hidden />;
}

/** A floating macOS-style dock: sections, profiles, search and theme. */
export function Dock({ socials, email, resume }: { socials: Social[]; email: string; resume: string }) {
  const mouseX = useMotionValue(Infinity);
  const active = useActiveSection();
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const [cmd, setCmd] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmd((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    document.body.style.overflow = cmd ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [cmd]);

  const dark = !mounted || resolvedTheme === "dark";
  const ic = "size-[18px]";
  const sw = 1.8;

  const sections: Item[] = [
    { key: "about", label: "About", icon: <UserRound className={ic} strokeWidth={sw} />, href: "#about", section: "about" },
    { key: "work", label: "Projects", icon: <LayoutGrid className={ic} strokeWidth={sw} />, href: "#work", section: "work" },
    { key: "websites", label: "Websites", icon: <Monitor className={ic} strokeWidth={sw} />, href: "#websites", section: "websites", className: "hidden sm:flex" },
    { key: "experience", label: "Experience", icon: <Briefcase className={ic} strokeWidth={sw} />, href: "#experience", section: "experience" },
    { key: "skills", label: "Skills", icon: <Code2 className={ic} strokeWidth={sw} />, href: "#skills", section: "skills" },
    { key: "achievements", label: "Achievements", icon: <Award className={ic} strokeWidth={sw} />, href: "#achievements", section: "achievements", className: "hidden sm:flex" },
    { key: "contact", label: "Contact", icon: <Mail className={ic} strokeWidth={sw} />, href: "#contact", section: "contact" },
  ];
  const links: Item[] = socials.map((s) => ({
    key: s.name,
    label: s.name,
    icon: <BrandIcon name={s.name} className={ic} />,
    href: s.url,
    external: true,
    className: "hidden md:flex",
  }));
  const tools: Item[] = [
    { key: "search", label: "Search  ⌘K", icon: <Search className={ic} strokeWidth={sw} />, onClick: () => setCmd(true), className: "hidden sm:flex" },
    {
      key: "theme",
      label: dark ? "Switch to light mode" : "Switch to dark mode",
      icon: dark ? <Sun className={ic} strokeWidth={sw} /> : <Moon className={ic} strokeWidth={sw} />,
      onClick: () => setTheme(dark ? "light" : "dark"),
    },
  ];

  const close = useCallback(() => setCmd(false), []);

  return (
    <>
      <nav aria-label="Primary" className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-3">
        <motion.div
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, type: "spring", stiffness: 200, damping: 24 }}
          onMouseMove={(e) => mouseX.set(e.clientX)}
          onMouseLeave={() => mouseX.set(Infinity)}
          className="pointer-events-auto flex h-[58px] items-end gap-1.5 rounded-[22px] border s-hairline bg-s-panel/75 px-2 pb-[9px] shadow-[0_20px_50px_-18px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:gap-2"
        >
          {sections.map((it) => (
            <DockIcon key={it.key} item={it} mouseX={mouseX} active={active === it.section} />
          ))}
          <Sep className="hidden md:block" />
          {links.map((it) => (
            <DockIcon key={it.key} item={it} mouseX={mouseX} active={false} />
          ))}
          <Sep />
          {tools.map((it) => (
            <DockIcon key={it.key} item={it} mouseX={mouseX} active={false} />
          ))}
        </motion.div>
      </nav>
      <CommandMenu open={cmd} onClose={close} socials={socials} email={email} resume={resume} />
    </>
  );
}

/** Slim, non-sticky top line: identity on the left, place and live time on the right. */
export function TopBar({ name, location, timeZone, tzLabel }: { name: string; location: string; timeZone: string; tzLabel: string }) {
  const [time, setTime] = useState("");
  useEffect(() => {
    const f = () => setTime(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone }).format(new Date()));
    f();
    const id = setInterval(f, 10_000);
    return () => clearInterval(id);
  }, [timeZone]);
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-5 pt-6 md:px-8">
      <a href="#about" className="flex items-center gap-2.5">
        <Logo />
        <span className="font-display text-[16px] font-bold tracking-tight text-s-fg">{name}</span>
      </a>
      <p className="font-mono text-[11px] text-s-mute" suppressHydrationWarning>
        <span className="hidden sm:inline">{location} · </span>
        {time || "--:--"} {tzLabel}
      </p>
    </header>
  );
}
