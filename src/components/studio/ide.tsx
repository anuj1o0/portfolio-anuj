"use client";

import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { EASE } from "./primitives";

/* Tiny tokenizer: enough colour to read like an editor, no dependency. */
type Tok = { t: string; c?: string };
const C = {
  kw: "text-[#ff7b72]",
  str: "text-[#a5d6ff]",
  com: "text-[#6e7681] italic",
  key: "text-[#ffa657]",
  id: "text-[#d2a8ff]",
  pun: "text-[#8b949e]",
  head: "text-[#f0883e] font-semibold",
};

function tokenize(line: string, md: boolean): Tok[] {
  if (md) {
    if (line.startsWith("#")) return [{ t: line, c: C.head }];
    if (line.startsWith("- ")) return [{ t: "- ", c: C.kw }, { t: line.slice(2) }];
    return [{ t: line }];
  }
  const out: Tok[] = [];
  const re = /(\/\/.*$)|("(?:[^"\\]|\\.)*")|\b(export|const|as|type|import|from)\b|\b([a-zA-Z_]\w*)(?=\s*:)|\b([a-zA-Z_]\w*)\b|([{}[\](),;:=])/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push({ t: line.slice(last, m.index) });
    if (m[1]) out.push({ t: m[1], c: C.com });
    else if (m[2]) out.push({ t: m[2], c: C.str });
    else if (m[3]) out.push({ t: m[3], c: C.kw });
    else if (m[4]) out.push({ t: m[4], c: C.key });
    else if (m[5]) out.push({ t: m[5], c: C.id });
    else if (m[6]) out.push({ t: m[6], c: C.pun });
    last = re.lastIndex;
  }
  if (last < line.length) out.push({ t: line.slice(last) });
  return out;
}

export type IdeFile = { name: string; code: string };
type TermLine = { cmd: string; out: string[] };

function FileIcon({ name }: { name: string }) {
  const md = name.endsWith(".md");
  return (
    <span className={cn("inline-flex h-3.5 w-5 items-center justify-center rounded-[3px] font-mono text-[8px] font-bold", md ? "bg-[#3b82f6]/20 text-[#79b8ff]" : "bg-[#3178c6]/25 text-[#79b8ff]")}>
      {md ? "MD" : "TS"}
    </span>
  );
}

function Terminal({ lines, start }: { lines: TermLine[]; start: boolean }) {
  const reduce = useReducedMotion();
  const [typed, setShown] = useState<{ cmd: string; out: string[]; done: boolean }[]>([]);
  const [typing, setTyping] = useState("");
  const shown = reduce && start ? lines.map((l) => ({ ...l, done: true })) : typed;

  useEffect(() => {
    if (!start || reduce) return;
    let cancelled = false;
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      await sleep(400);
      for (const l of lines) {
        for (let i = 1; i <= l.cmd.length; i++) {
          if (cancelled) return;
          setTyping(l.cmd.slice(0, i));
          await sleep(28 + Math.random() * 40);
        }
        await sleep(220);
        if (cancelled) return;
        setTyping("");
        setShown((s) => [...s, { ...l, done: true }]);
        await sleep(650);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [start, lines, reduce]);

  return (
    <div className="h-full overflow-hidden px-4 py-3 font-mono text-[12px] leading-[1.7]">
      {shown.map((l, i) => (
        <div key={i}>
          <p>
            <span className="text-[#7ee787]">➜</span> <span className="text-[#79c0ff]">~/anuj</span>{" "}
            <span className="text-[#e6edf3]">{l.cmd}</span>
          </p>
          {l.out.map((o, k) => (
            <motion.p
              key={k}
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: k * 0.06 }}
              className="text-[#8b949e]"
            >
              <span className="text-[#3fb950]">✓</span> {o}
            </motion.p>
          ))}
        </div>
      ))}
      {shown.length < lines.length && (
        <p>
          <span className="text-[#7ee787]">➜</span> <span className="text-[#79c0ff]">~/anuj</span>{" "}
          <span className="text-[#e6edf3]">{typing}</span>
          <span className="s-caret ml-0.5 inline-block h-3.5 w-[7px] translate-y-[2px] bg-[#e6edf3]" />
        </p>
      )}
      {shown.length === lines.length && (
        <p>
          <span className="text-[#7ee787]">➜</span> <span className="text-[#79c0ff]">~/anuj</span>{" "}
          <span className="s-caret ml-0.5 inline-block h-3.5 w-[7px] translate-y-[2px] bg-[#e6edf3]" />
        </p>
      )}
    </div>
  );
}

export function Ide({ files, terminal }: { files: IdeFile[]; terminal: TermLine[] }) {
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const file = files[active];
  const md = file.name.endsWith(".md");
  const lines = file.code.split("\n");

  return (
    <div ref={ref} className="bezel">
      <div className="overflow-hidden rounded-[19px] border border-white/[0.07] bg-[#0b0b0c] text-[#e6edf3] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
        {/* Title bar */}
        <div className="flex items-center gap-3 border-b border-white/[0.07] px-4 py-2.5">
          <div className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-[#ff5f57]" />
            <span className="size-2.5 rounded-full bg-[#febc2e]" />
            <span className="size-2.5 rounded-full bg-[#28c840]" />
          </div>
          <p className="mx-auto font-mono text-[11px] text-white/40">anuj — {file.name}</p>
          <span className="w-[46px]" />
        </div>

        <div className="grid md:grid-cols-[190px_1fr]">
          {/* Explorer */}
          <aside className="hidden border-r border-white/[0.07] py-3 md:block" aria-label="Files">
            <p className="px-4 pb-2 text-[10px] font-semibold uppercase tracking-wider text-white/35">Explorer</p>
            <p className="flex items-center gap-1.5 px-4 py-1 font-mono text-[12px] text-white/70">
              <span className="text-white/40">▾</span> anuj
            </p>
            {files.map((f, i) => (
              <button
                key={f.name}
                type="button"
                onClick={() => setActive(i)}
                className={cn(
                  "flex w-full items-center gap-2 py-1 pl-8 pr-3 text-left font-mono text-[12px] transition-colors",
                  i === active ? "bg-white/[0.07] text-white" : "text-white/55 hover:bg-white/[0.03] hover:text-white/85"
                )}
              >
                <FileIcon name={f.name} />
                {f.name}
              </button>
            ))}
          </aside>

          <div className="min-w-0">
            {/* Tabs */}
            <div className="no-scrollbar flex overflow-x-auto border-b border-white/[0.07]" role="tablist" aria-label="Open files">
              {files.map((f, i) => (
                <button
                  key={f.name}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  onClick={() => setActive(i)}
                  className={cn(
                    "relative flex shrink-0 items-center gap-2 border-r border-white/[0.07] px-4 py-2 font-mono text-[12px] transition-colors",
                    i === active ? "bg-[#0f0f11] text-white" : "text-white/45 hover:text-white/80"
                  )}
                >
                  {i === active && <motion.span layoutId="ide-tab" className="absolute inset-x-0 top-0 h-[2px] bg-[#e8452f]" />}
                  <FileIcon name={f.name} />
                  {f.name}
                </button>
              ))}
            </div>

            {/* Code */}
            <div className="relative h-[300px] overflow-auto bg-[#0f0f11] py-3 md:h-[320px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.pre
                  key={file.name}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="font-mono text-[12.5px] leading-[1.75]"
                >
                  {lines.map((ln, i) => (
                    <div key={i} className="flex hover:bg-white/[0.025]">
                      <span className="w-12 shrink-0 select-none pr-4 text-right text-white/20">{i + 1}</span>
                      <code className="whitespace-pre pr-6">
                        {tokenize(ln, md).map((tk, k) => (
                          <span key={k} className={tk.c}>
                            {tk.t}
                          </span>
                        ))}
                      </code>
                    </div>
                  ))}
                </motion.pre>
              </AnimatePresence>
            </div>

            {/* Panel */}
            <div className="border-t border-white/[0.07]">
              <div className="flex gap-5 px-4 pt-2 text-[10px] font-medium uppercase tracking-wider">
                <span className="text-white/35">Problems</span>
                <span className="text-white/35">Output</span>
                <span className="border-b border-[#e8452f] pb-1.5 text-white/85">Terminal</span>
              </div>
              <div className="h-[236px] bg-[#0b0b0c] md:h-[168px]">
                <Terminal lines={terminal} start={inView} />
              </div>
            </div>
          </div>
        </div>

        {/* Status bar */}
        <div className="flex items-center justify-between bg-[#cd1c18] px-3 py-1 font-mono text-[10px] text-white/90">
          <span>⎇ main</span>
          <span className="hidden sm:inline">{md ? "Markdown" : "TypeScript"} · UTF-8 · LF</span>
        </div>
      </div>
    </div>
  );
}
