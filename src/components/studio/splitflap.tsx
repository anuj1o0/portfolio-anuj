"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+-.,·&@";

/** One flap: steps forward through the drum until it lands on its letter. */
function Flap({ target, delay }: { target: string; delay: number }) {
  const reduce = useReducedMotion();
  const [pos, setPos] = useState(0);
  const idx = useRef(0);

  useEffect(() => {
    if (reduce) return;
    const goal = Math.max(0, CHARS.indexOf(target));
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      if (idx.current === goal) return;
      idx.current = (idx.current + 1) % CHARS.length;
      setPos(idx.current);
      timer = setTimeout(step, 34);
    };
    timer = setTimeout(step, delay);
    return () => clearTimeout(timer);
  }, [target, delay, reduce]);

  // With reduced motion the flap shows its letter straight away.
  const shownPos = reduce ? Math.max(0, CHARS.indexOf(target)) : pos;
  const ch = CHARS[shownPos];

  return (
    <span className="relative inline-flex h-[2.15em] w-[1.35em] items-center justify-center overflow-hidden rounded-[5px] bg-gradient-to-b from-[#232326] to-[#18181a] font-mono font-bold text-[#f3f3f1] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_1px_2px_rgba(0,0,0,0.5)] [perspective:200px]">
      <motion.span
        key={shownPos}
        initial={reduce ? false : { rotateX: -70, opacity: 0.4 }}
        animate={{ rotateX: 0, opacity: 1 }}
        transition={{ duration: 0.08 }}
        className="block origin-center"
      >
        {ch === " " ? " " : ch}
      </motion.span>
      <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-px bg-black/70" />
      <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-white/[0.03]" />
    </span>
  );
}

/** A small departures-board that cycles through short messages. */
export function SplitFlap({ messages, cols = 12, interval = 5200 }: { messages: [string, string][]; cols?: number; interval?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-40px" });
  const [i, setI] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const id = setInterval(() => setI((n) => (n + 1) % messages.length), interval);
    return () => clearInterval(id);
  }, [inView, messages.length, interval]);

  const pad = (s: string) => s.toUpperCase().padEnd(cols, " ").slice(0, cols);
  const [a, b] = messages[i];

  return (
    <div ref={ref} className="space-y-1.5" aria-live="polite" aria-label={`${a} ${b}`}>
      {[pad(a), pad(b)].map((row, r) => (
        <div key={r} className="flex gap-[3px]" aria-hidden>
          {row.split("").map((c, k) => (
            <Flap key={k} target={inView ? c : " "} delay={(k + r * 3) * 45} />
          ))}
        </div>
      ))}
    </div>
  );
}
