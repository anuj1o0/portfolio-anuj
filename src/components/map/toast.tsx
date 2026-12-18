"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Navigation } from "lucide-react";
import { useEffect, useState } from "react";

const EVENT = "map:toast";

/** Shows a short navigation-style notification at the bottom of the screen. */
export function notify(message: string) {
  window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: message }));
}

export function Toaster() {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const onToast = (e: Event) => {
      clearTimeout(timer);
      setToast({ id: Date.now(), message: (e as CustomEvent<string>).detail });
      timer = setTimeout(() => setToast(null), 2600);
    };
    window.addEventListener(EVENT, onToast);
    return () => {
      window.removeEventListener(EVENT, onToast);
      clearTimeout(timer);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex justify-center px-4" role="status" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ y: 30, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 16, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="m-glass flex items-center gap-3 rounded-full py-2 pl-2 pr-5 text-[14px] font-semibold text-m-fg"
          >
            <span className="inline-flex size-8 items-center justify-center rounded-full bg-m-route text-white dark:text-[#04121c]">
              <Navigation className="size-4 fill-current" />
            </span>
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
