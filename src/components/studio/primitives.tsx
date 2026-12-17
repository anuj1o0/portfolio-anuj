"use client";

import { TextBlurReveal } from "@/components/wensity/text-blur-reveal";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export const EASE = [0.22, 1, 0.36, 1] as const;

/** Fade, lift and un-blur into place the first time it scrolls into view. */
export function BlurIn({
  children,
  delay = 0,
  y = 12,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Metallic heading revealed word by word. Each word carries its own gradient. */
export function MetalHeading({ text, className, as: Tag = "h2" }: { text: string; className?: string; as?: "h1" | "h2" }) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  return (
    <Tag className={cn("font-display font-bold tracking-[-0.035em]", className)}>
      {words.map((w, i) => (
        <motion.span
          key={i}
          className="metal-text inline-block pb-[0.08em]"
          initial={reduce ? false : { opacity: 0, y: "0.35em", filter: "blur(10px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: i * 0.05, ease: EASE }}
        >
          {w}
          {i < words.length - 1 && " "}
        </motion.span>
      ))}
    </Tag>
  );
}

/** Section title: an index and label in mono, a metallic heading, an optional note. */
export function PortfolioHead({ index, label, title, note }: { index: string; label: string; title: string; note?: string }) {
  return (
    <div className="mb-8 flex flex-col gap-3 md:mb-10 md:flex-row md:items-end md:justify-between">
      <div>
        <BlurIn y={8}>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-s-mute">
            <span className="text-[#e8452f]">{index}</span> / {label}
          </p>
        </BlurIn>
        <MetalHeading text={title} className="mt-2 pb-1 text-[2rem] leading-[1.05] md:text-[2.6rem]" />
      </div>
      {note && (
        <TextBlurReveal
          text={note}
          delay={18}
          className="max-w-sm text-[14px] leading-relaxed text-s-mute md:text-right"
        />
      )}
    </div>
  );
}

/** A page section with the shared width and spacing. */
export function Block({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("scroll-mt-6 py-14 md:py-20", className)}>
      <div className="mx-auto max-w-6xl px-5 md:px-8">{children}</div>
    </section>
  );
}

/** Double-bezel card: a shell with a hairline holding a raised panel. */
export function Bezel({ children, className, inner }: { children: ReactNode; className?: string; inner?: string }) {
  return (
    <div className={cn("bezel", className)}>
      <div className={cn("bezel-inner h-full", inner)}>{children}</div>
    </div>
  );
}

export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("font-mono text-[10.5px] uppercase tracking-[0.14em] text-s-mute", className)}>{children}</p>;
}
