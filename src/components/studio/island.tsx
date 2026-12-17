"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

/** Show a short message in the island at the top of the screen. */
export function notify(message: string) {
  window.dispatchEvent(new CustomEvent<string>("island", { detail: message }));
}

/** A black pill that swells out of the top edge to confirm an action. */
export function DynamicIsland() {
  const [msg, setMsg] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const on = (e: Event) => {
      setMsg((e as CustomEvent<string>).detail);
      setTick((t) => t + 1);
    };
    window.addEventListener("island", on);
    return () => window.removeEventListener("island", on);
  }, []);

  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 2200);
    return () => clearTimeout(t);
  }, [msg, tick]);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[95] flex justify-center" role="status" aria-live="polite">
      <AnimatePresence>
        {msg && (
          <motion.div
            key={tick}
            initial={{ width: 110, height: 34, borderRadius: 20, opacity: 0, y: -8 }}
            animate={{ width: "auto", height: 44, borderRadius: 24, opacity: 1, y: 0 }}
            exit={{ width: 110, height: 34, opacity: 0, y: -8 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="flex items-center overflow-hidden bg-black text-white shadow-[0_10px_30px_-8px_rgba(0,0,0,0.6),inset_0_0_0_1px_rgba(255,255,255,0.08)]"
          >
            <motion.div
              initial={{ opacity: 0, filter: "blur(6px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              transition={{ delay: 0.12, duration: 0.3 }}
              className="flex items-center gap-2.5 whitespace-nowrap pl-2 pr-5"
            >
              <span className="inline-flex size-7 items-center justify-center rounded-full bg-emerald-500/20">
                <svg viewBox="0 0 20 20" className="size-4 text-emerald-400" fill="none">
                  <motion.path
                    d="M5 10.5l3.2 3.2L15 7"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: 0.2, duration: 0.35 }}
                  />
                </svg>
              </span>
              <span className="text-[13px] font-medium">{msg}</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
