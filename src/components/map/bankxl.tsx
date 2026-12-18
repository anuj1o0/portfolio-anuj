"use client";

import { BeforeAfterCard } from "@/components/wensity/before-after-card";
import { NumberTicker } from "@/components/wensity/count-up-animation";
import type { Project } from "@/data/resume";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Braces, FileSpreadsheet, FileText, Sheet } from "lucide-react";
import { useState } from "react";
import { EASE, Reveal } from "./ui";

// Sample rows (fictional) shown in the CSV and JSON views; they match the images.
const ROWS = [
  ["2026-04-01", "UPI/FOODCOURT/ORDER/402918", "Staff welfare", "450.00", "", "49550.00"],
  ["2026-04-03", "NEFT/SALARY/NORTHWIND LABS", "Salary received", "", "82000.00", "131550.00"],
  ["2026-04-05", "NEFT/RENT/APR/LANDLORD", "Rent", "25000.00", "", "106550.00"],
  ["2026-04-07", "NACH/LIFE INSURANCE PREMIUM", "Insurance", "3200.00", "", "103350.00"],
];

const CSV = ["date,description,ledger,debit,credit,balance", ...ROWS.map((r) => r.map((c) => (c.includes(",") ? `"${c}"` : c)).join(","))].join("\n");
const JSON_OUT = JSON.stringify(
  {
    statement: { bank: "Sample Bank", period: "2026-04", balance_proof: "passed" },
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

function CodeOut({ name, code }: { name: string; code: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border m-hair bg-[#0b0f16] text-[#d6deeb]">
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

export function BankXLFeature({ project }: { project: Project }) {
  const [format, setFormat] = useState<(typeof FORMATS)[number]["id"]>("xlsx");

  return (
    <Reveal>
      <article className="m-panel relative overflow-hidden">
        <div className="m-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(70%_60%_at_80%_20%,black,transparent)]" />
        <div className="relative grid gap-10 p-5 sm:p-7 lg:grid-cols-[0.9fr_1.25fr] lg:p-10">
          <div className="flex min-w-0 flex-col">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[12px] font-bold text-emerald-700 dark:text-emerald-400">
                <span className="relative flex size-2">
                  <span className="m-ping absolute inset-0 rounded-full bg-emerald-500" />
                  <span className="relative size-2 rounded-full bg-emerald-500" />
                </span>
                Live, with paying users
              </span>
              <span className="m-label text-m-mute">{project.category}</span>
            </div>
            <h3 className="mt-5 font-display text-5xl font-black tracking-[-0.04em] text-m-fg md:text-6xl">{project.title}</h3>
            <p className="mt-4 text-[17px] leading-relaxed text-m-fg/85">{project.summary}</p>

            <ul className="mt-6 space-y-3">
              {project.points.map((p) => (
                <li key={p} className="flex gap-3 text-[15px] leading-relaxed text-m-mute">
                  <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-m-route" />
                  {p}
                </li>
              ))}
            </ul>

            <div className="mt-7 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border m-hair bg-m-raise p-4">
                <p className="font-display text-4xl font-black tracking-tight text-m-fg">
                  <NumberTicker value={20} suffix="+" />
                </p>
                <p className="mt-1 text-[13px] text-m-mute">Indian bank formats</p>
              </div>
              <div className="rounded-2xl border m-hair bg-m-raise p-4">
                <p className="font-display text-4xl font-black tracking-tight text-m-fg">
                  <NumberTicker value={3} />
                </p>
                <p className="mt-1 text-[13px] text-m-mute">Output formats</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-1.5">
              {project.stack.map((s) => (
                <span key={s} className="rounded-lg border m-hair px-2.5 py-1 text-[12.5px] font-semibold text-m-fg/80">
                  {s}
                </span>
              ))}
            </div>

            {project.link && (
              <a href={project.link.href} target="_blank" rel="noreferrer" className="m-go mt-8 inline-flex h-11 w-fit items-center gap-2 rounded-full px-5 text-[15px] font-bold">
                {project.link.label} <ArrowUpRight className="size-4" />
              </a>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-[14px] font-semibold text-m-fg">
                <FileText className="size-4 text-m-mute" />
                Statement.pdf
                <span className="text-m-mute">→</span>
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
                    className={cn("relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-bold transition-colors", format === f.id ? "text-white dark:text-[#04121c]" : "text-m-mute hover:text-m-fg")}
                  >
                    {format === f.id && <motion.span layoutId="fmt" className="absolute inset-0 rounded-full bg-m-route" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                    <f.icon className="relative size-3.5" />
                    <span className="relative">{f.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div id="bankxl-output" role="tabpanel" className="mt-4">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={format}
                  initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  {format === "xlsx" && (
                    <BeforeAfterCard
                      beforeSrc="/images/bankxl/statement.png"
                      afterSrc="/images/bankxl/excel.png"
                      beforeAlt="A scanned bank statement page"
                      afterAlt="The same statement as an Excel sheet with ledgers and balance checks"
                      beforeLabel="Statement PDF"
                      afterLabel="Excel"
                      caption="Drag to convert. Sample data."
                      showPercent={false}
                    />
                  )}
                  {format === "csv" && <CodeOut name="statement_apr2026.csv" code={CSV} />}
                  {format === "json" && <CodeOut name="statement_apr2026.json" code={JSON_OUT} />}
                </motion.div>
              </AnimatePresence>
            </div>

            <ol className="mt-5 grid grid-cols-4 gap-2 text-center">
              {["Upload PDF", "Parse rows", "Check balances", "Export"].map((s, i) => (
                <li key={s} className="relative">
                  {i > 0 && <span className="absolute right-1/2 top-[13px] h-[3px] w-full -translate-y-1/2 rounded-full bg-m-route/25" aria-hidden />}
                  <span className="relative mx-auto grid size-[26px] place-items-center rounded-full bg-m-route text-[12px] font-black text-white dark:text-[#04121c]">{i + 1}</span>
                  <span className="mt-2 block text-[12px] font-semibold text-m-mute">{s}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </article>
    </Reveal>
  );
}
