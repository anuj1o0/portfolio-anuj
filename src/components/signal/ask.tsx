"use client";

import { LiquidMultimodalInput } from "@/components/wensity/liquid-multimodal-input";
import { VoiceAuroraWave } from "@/components/wensity/voice-aurora-wave";
import type { Answer } from "@/data/resume";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { EASE } from "./ui";

type Msg = { id: number; from: "you" | "anuj"; text: string; link?: Answer["link"] };

const GREETING =
  "Hi, I'm Anuj. Ask me about my work at HERE, BankXL, freelance projects, or anything else on my resume.";

function match(q: string, answers: Answer[], email: string): Pick<Msg, "text" | "link"> {
  const query = q.toLowerCase();
  let best: Answer | undefined;
  let score = 0;
  for (const a of answers) {
    const s = a.keywords.reduce((n, k) => n + (query.includes(k) ? 1 : 0), 0);
    if (s > score) {
      score = s;
      best = a;
    }
  }
  if (best) return { text: best.answer, link: best.link };
  return {
    text: `I don't have an answer for that here, but I'm happy to talk. Email me at ${email}, or try asking about HERE, BankXL, freelance work, my stack or my education.`,
    link: { label: "Contact", href: "#contact" },
  };
}

/** Types out the newest answer; older ones render in full. */
function Typed({ text, onDone }: { text: string; onDone: () => void }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  const shown = reduce ? text.length : n;
  useEffect(() => {
    if (reduce) {
      onDone();
      return;
    }
    let v = 0;
    const t = setInterval(() => {
      v += 3;
      setN(v);
      if (v >= text.length) {
        clearInterval(t);
        onDone();
      }
    }, 16);
    return () => clearInterval(t);
  }, [text, reduce, onDone]);
  return (
    <>
      {text.slice(0, shown)}
      {shown < text.length && <span className="sg-caret ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] bg-m-fg" />}
    </>
  );
}

/** "Ask about me": a chat that answers from the resume, right in the browser. */
export function AskCard({ answers, email, avatar }: { answers: Answer[]; email: string; avatar: string }) {
  const [msgs, setMsgs] = useState<Msg[]>([{ id: 0, from: "anuj", text: GREETING }]);
  const [typing, setTyping] = useState<number | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const done = useCallback(() => setTyping(null), []);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);

  const ask = (q: string) => {
    const text = q.trim();
    if (!text) return;
    const reply = match(text, answers, email);
    const you = { id: nextId.current++, from: "you" as const, text };
    const anuj = { id: nextId.current++, from: "anuj" as const, ...reply };
    setMsgs((m) => [...m.slice(-6), you, anuj]);
    setTyping(anuj.id);
  };

  const asked = new Set(msgs.filter((m) => m.from === "you").map((m) => m.text));

  return (
    <div className="sg-card sg-lit flex h-full flex-col overflow-hidden">
      <div className="flex items-center gap-3 border-b m-hair px-4 py-3">
        <span className="pointer-events-none relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-full" aria-hidden>
          <span className="absolute inset-0 scale-[1.6]">
            <VoiceAuroraWave size={70} level={typing !== null ? 0.85 : 0.18} demo />
          </span>
        </span>
        <div className="min-w-0">
          <p className="text-[14.5px] font-semibold text-m-fg">Ask about me</p>
          <p className="truncate text-[12px] text-m-mute">Answers from my resume. Not a live AI.</p>
        </div>
        <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
          <span className="size-1.5 rounded-full bg-emerald-500" /> Online
        </span>
      </div>

      <div ref={scroller} className="no-scrollbar max-h-[320px] min-h-[220px] flex-1 space-y-3 overflow-y-auto px-4 py-4 lg:max-h-none" aria-live="polite">
        <AnimatePresence initial={false}>
          {msgs.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.35, ease: EASE }}
              className={cn("flex gap-2", m.from === "you" && "justify-end")}
            >
              {m.from === "anuj" && (
                // eslint-disable-next-line @next/next/no-img-element -- tiny static avatar
                <img src={avatar} alt="" className="mt-0.5 size-7 shrink-0 rounded-full object-cover" />
              )}
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[14px] leading-relaxed",
                  m.from === "you" ? "sg-fill rounded-br-md text-white" : "rounded-tl-md bg-m-raise text-m-fg/90"
                )}
              >
                {m.from === "anuj" && typing === m.id ? <Typed text={m.text} onDone={done} /> : m.text}
                {m.link && typing !== m.id && (
                  <a href={m.link.href} className="mt-2 flex w-fit items-center gap-1 text-[12.5px] font-semibold text-m-violet hover:underline">
                    {m.link.label} <ArrowRight className="size-3.5" />
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pb-3">
        {answers
          .filter((a) => !asked.has(a.prompt))
          .slice(0, 4)
          .map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => ask(a.prompt)}
              className="sg-ghost shrink-0 rounded-full px-3 py-1.5 text-[12.5px] font-medium text-m-fg/85"
            >
              {a.prompt}
            </button>
          ))}
      </div>

      <div className="px-3 pb-3">
        <LiquidMultimodalInput hideModel placeholder="Ask about my work…" maxHeight={120} accept="" onSubmit={(v) => ask(v)} className="[&_textarea]:min-h-0" />
      </div>
    </div>
  );
}
