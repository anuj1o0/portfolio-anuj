"use client";

import { ProjectScreen } from "@/components/map/visuals";
import { Badge } from "@/components/wensity/badge";
import { BeforeAfterCard } from "@/components/wensity/before-after-card";
import { FileUploader, type UploadFile } from "@/components/wensity/file-uploader";
import type { Project } from "@/data/resume";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Braces, FileSpreadsheet, RotateCcw, Sheet, ShieldCheck, Sparkles } from "lucide-react";
import { useCallback, useState } from "react";
import { Card, EASE, Reveal } from "./ui";

// Fictional sample rows for the CSV and JSON views; they match the images.
const ROWS = [
  ["2026-04-01", "UPI/FOODCOURT/ORDER/402918", "Staff welfare", "450.00", "", "49550.00"],
  ["2026-04-03", "NEFT/SALARY/NORTHWIND LABS", "Salary received", "", "82000.00", "131550.00"],
  ["2026-04-05", "NEFT/RENT/APR/LANDLORD", "Rent", "25000.00", "", "106550.00"],
  ["2026-04-07", "NACH/LIFE INSURANCE PREMIUM", "Insurance", "3200.00", "", "103350.00"],
];
const CSV = ["date,description,ledger,debit,credit,balance", ...ROWS.map((r) => r.join(","))].join("\n");
const JSON_OUT = JSON.stringify(
  {
    statement: { bank: "Sample Bank", period: "2026-04" },
    transactions: ROWS.slice(0, 2).map(([date, description, ledger, debit, credit, balance]) => ({
      date,
      description,
      ledger,
      debit: debit ? Number(debit) : null,
      credit: credit ? Number(credit) : null,
      balance: Number(balance),
    })),
  },
  null,
  2
);

const FORMATS = [
  { id: "xlsx", label: "Excel", icon: FileSpreadsheet },
  { id: "csv", label: "CSV", icon: Sheet },
  { id: "json", label: "JSON", icon: Braces },
] as const;

function Code({ name, code }: { name: string; code: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border m-hair bg-[#0a0c12] text-[#d6deeb]">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-2 font-mono text-[12px] text-white/50">{name}</span>
      </div>
      <pre className="no-scrollbar aspect-[1200/760] overflow-auto p-4 font-mono text-[12px] leading-relaxed sm:text-[13px]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

/** Simulated conversion: progress runs locally, nothing is uploaded. */
const simulate = (_file: File, onProgress: (p: number) => void) =>
  new Promise<void>((resolve) => {
    let p = 0;
    const t = setInterval(() => {
      p = Math.min(100, p + 9 + Math.random() * 14);
      onProgress(Math.round(p));
      if (p >= 100) {
        clearInterval(t);
        resolve();
      }
    }, 140);
  });

function ConverterDemo() {
  const [stage, setStage] = useState<"upload" | "result">("upload");
  const [format, setFormat] = useState<(typeof FORMATS)[number]["id"]>("xlsx");
  const [key, setKey] = useState(0);

  const onChange = useCallback((files: UploadFile[]) => {
    if (files.some((f) => f.status === "success")) setTimeout(() => setStage("result"), 450);
  }, []);

  return (
    <div className="flex h-full flex-col">
      <AnimatePresence mode="wait" initial={false}>
        {stage === "upload" ? (
          <motion.div key={`up-${key}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8, filter: "blur(6px)" }} transition={{ duration: 0.35, ease: EASE }}>
            <FileUploader
              accept=".pdf,application/pdf"
              multiple={false}
              maxFiles={1}
              maxSize={25 * 1024 * 1024}
              className="fu-soft max-w-none"
              buttonLabel="Choose a statement PDF"
              description="or drop it here. This demo runs in your browser; nothing is uploaded."
              onUpload={simulate}
              onChange={onChange}
            />
            <button
              type="button"
              onClick={() => setStage("result")}
              className="sg-ghost mt-3 inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-[14px] font-semibold text-m-fg"
            >
              <Sparkles className="size-4 text-m-violet" /> No PDF handy? Use a sample statement
            </button>
          </motion.div>
        ) : (
          <motion.div key="result" initial={{ opacity: 0, y: 10, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: EASE }}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[13.5px] font-semibold text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="size-4" /> Converted. Every balance checked.
              </p>
              <div role="tablist" aria-label="Output format" className="flex rounded-full border m-hair bg-m-raise p-1">
                {FORMATS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={format === f.id}
                    aria-controls="bankxl-output"
                    onClick={() => setFormat(f.id)}
                    className={cn("relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition-colors", format === f.id ? "text-white" : "text-m-mute hover:text-m-fg")}
                  >
                    {format === f.id && <motion.span layoutId="fmt" className="sg-fill absolute inset-0 rounded-full" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                    <f.icon className="relative size-3.5" />
                    <span className="relative">{f.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div id="bankxl-output" role="tabpanel">
              {format === "xlsx" && (
                <BeforeAfterCard
                  beforeSrc="/images/bankxl/statement.png"
                  afterSrc="/images/bankxl/excel.png"
                  beforeAlt="A scanned bank statement page"
                  afterAlt="The same statement as an Excel sheet with ledgers and balance checks"
                  beforeLabel="Statement PDF"
                  afterLabel="Excel"
                  caption="Drag to compare. Sample data."
                  showPercent={false}
                />
              )}
              {format === "csv" && <Code name="statement_apr2026.csv" code={CSV} />}
              {format === "json" && <Code name="statement_apr2026.json" code={JSON_OUT} />}
            </div>
            <button
              type="button"
              onClick={() => {
                setStage("upload");
                setKey((k) => k + 1);
              }}
              className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-m-mute hover:text-m-fg"
            >
              <RotateCcw className="size-3.5" /> Try another
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Panel({ p }: { p: Project }) {
  return (
    <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[1fr_1.12fr] lg:gap-10">
      <div className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-center gap-2">
          {p.live && (
            <Badge variant="success" radius="pill" pulseDot>
              Live · paying users
            </Badge>
          )}
          <Badge variant="outline" radius="pill">
            {p.category}
          </Badge>
        </div>
        <h3 className="mt-4 font-display text-[2.6rem] font-bold leading-none tracking-[-0.04em] text-m-fg sm:text-5xl">{p.title}</h3>
        <p className="mt-3 text-[16px] leading-relaxed text-m-fg/85">{p.summary}</p>
        <ul className="mt-5 space-y-2.5">
          {p.points.map((pt) => (
            <li key={pt} className="flex gap-2.5 text-[14px] leading-relaxed text-m-mute">
              <span className="sg-fill mt-2 size-1.5 shrink-0 rounded-full" />
              {pt}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap gap-2">
          {p.facts.map((f) => (
            <span key={f.label} className="rounded-xl border m-hair bg-m-raise/70 px-3 py-1.5 text-[13px] font-semibold text-m-fg">
              {f.value} <span className="font-normal text-m-mute">· {f.label}</span>
            </span>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {p.stack.map((s) => (
            <Badge key={s} variant="neutral" size="sm">
              {s}
            </Badge>
          ))}
        </div>
        {p.link && (
          <a
            href={p.link.href}
            target="_blank"
            rel="noreferrer"
            className={cn(
              "mt-6 inline-flex h-11 w-fit items-center gap-2 rounded-[14px] px-5 text-[14.5px] font-semibold transition-transform hover:-translate-y-0.5",
              p.live ? "sg-fill text-white shadow-[0_10px_30px_-12px_rgb(var(--m-violet)/0.8)]" : "sg-ghost text-m-fg"
            )}
          >
            {p.link.label} <ArrowUpRight className="size-4" />
          </a>
        )}
      </div>

      <div className="min-w-0">
        {p.visual === "bankxl" ? (
          <>
            <p className="sg-label mb-3 text-m-mute">Try it · convert a statement</p>
            <ConverterDemo />
          </>
        ) : (
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border m-hair bg-[#0a0c12] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.7)] lg:mt-7">
            <ProjectScreen visual={p.visual} />
          </div>
        )}
      </div>
    </div>
  );
}

/** Every project in one card: pick one from the tabs, the panel swaps in place. */
export function Work({ projects }: { projects: Project[] }) {
  const [current, setCurrent] = useState(0);
  const p = projects[current];

  return (
    <Reveal>
      <Card lit className="overflow-hidden">
        <div role="tablist" aria-label="Projects" className="no-scrollbar flex overflow-x-auto border-b m-hair">
          {projects.map((proj, i) => {
            const on = i === current;
            return (
              <button
                key={proj.title}
                type="button"
                role="tab"
                id={`project-tab-${i}`}
                aria-selected={on}
                aria-controls="project-panel"
                onClick={() => setCurrent(i)}
                className={cn("group relative min-w-[11rem] flex-1 px-5 py-4 text-left transition-colors sm:px-6", on ? "bg-m-line/[0.03]" : "hover:bg-m-line/[0.02]")}
              >
                <span className="flex items-center gap-2 font-mono text-[11px] text-m-mute">
                  {String(i + 1).padStart(2, "0")}
                  {proj.live && <span className="size-1.5 rounded-full bg-emerald-500" />}
                </span>
                <span className={cn("mt-1 block font-display text-[1.15rem] font-bold tracking-tight transition-colors", on ? "text-m-fg" : "text-m-mute group-hover:text-m-fg")}>{proj.title}</span>
                <span className="block truncate text-[12.5px] text-m-mute">{proj.category}</span>
                {on && <motion.span layoutId="project-bar" className="sg-fill absolute inset-x-0 bottom-0 h-0.5" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
              </button>
            );
          })}
        </div>
        <div id="project-panel" role="tabpanel" aria-labelledby={`project-tab-${current}`}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <Panel p={p} />
            </motion.div>
          </AnimatePresence>
        </div>
      </Card>
    </Reveal>
  );
}
