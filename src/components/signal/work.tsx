"use client";

import { ProjectScreen } from "@/components/map/visuals";
import { Badge } from "@/components/wensity/badge";
import { BeforeAfterCard } from "@/components/wensity/before-after-card";
import { Carousel, CarouselContent, CarouselDots, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/wensity/carousel";
import { NumberTicker } from "@/components/wensity/count-up-animation";
import { FileUploader, type UploadFile } from "@/components/wensity/file-uploader";
import { TextSpectrum } from "@/components/wensity/text-spectrum";
import type { Project } from "@/data/resume";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Braces, FileSpreadsheet, RotateCcw, Sheet, ShieldCheck, Sparkles } from "lucide-react";
import { useCallback, useState } from "react";
import { Card, EASE, Reveal, SPECTRUM } from "./ui";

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
              color="#8b5cf6"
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

function BankXL({ p }: { p: Project }) {
  return (
    <Reveal>
      <Card lit className="overflow-hidden">
        <div className="sg-dots pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(60%_60%_at_80%_30%,black,transparent)]" />
        <div className="grid gap-10 p-5 sm:p-8 lg:grid-cols-[0.95fr_1.2fr] lg:p-10">
          <div className="flex min-w-0 flex-col">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="success" radius="pill" pulseDot>
                Live · paying users
              </Badge>
              <Badge variant="outline" radius="pill">
                {p.category}
              </Badge>
            </div>
            <TextSpectrum as="h3" text={p.title} colors={SPECTRUM} duration={6} className="mt-5 font-display text-6xl font-bold tracking-[-0.045em] md:text-7xl" />
            <p className="mt-4 text-[17px] leading-relaxed text-m-fg/85">{p.summary}</p>
            <ul className="mt-6 space-y-3">
              {p.points.map((pt) => (
                <li key={pt} className="flex gap-3 text-[15px] leading-relaxed text-m-mute">
                  <span className="sg-fill mt-[9px] size-1.5 shrink-0 rounded-full" />
                  {pt}
                </li>
              ))}
            </ul>
            <div className="mt-7 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border m-hair bg-m-raise p-4">
                <p className="font-display text-4xl font-bold tracking-tight text-m-fg">
                  <NumberTicker value={20} suffix="+" />
                </p>
                <p className="mt-1 text-[13px] text-m-mute">Indian bank formats</p>
              </div>
              <div className="rounded-2xl border m-hair bg-m-raise p-4">
                <p className="font-display text-4xl font-bold tracking-tight text-m-fg">
                  <NumberTicker value={3} />
                </p>
                <p className="mt-1 text-[13px] text-m-mute">Output formats</p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-1.5">
              {p.stack.map((s) => (
                <Badge key={s} variant="neutral" size="sm">
                  {s}
                </Badge>
              ))}
            </div>
            {p.link && (
              <a href={p.link.href} target="_blank" rel="noreferrer" className="sg-fill mt-8 inline-flex h-11 w-fit items-center gap-2 rounded-[14px] px-5 text-[15px] font-semibold text-white shadow-[0_10px_30px_-10px_rgba(139,92,246,0.8)] transition-transform hover:-translate-y-0.5">
                {p.link.label} <ArrowUpRight className="size-4" />
              </a>
            )}
          </div>
          <div className="min-w-0">
            <p className="sg-label mb-4 text-m-mute">Try it · convert a statement</p>
            <ConverterDemo />
          </div>
        </div>
      </Card>
    </Reveal>
  );
}

function ProjectSlide({ p, i, total }: { p: Project; i: number; total: number }) {
  return (
    <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-10">
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border m-hair bg-[#0a0c12] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.7)]">
        <ProjectScreen visual={p.visual} />
      </div>
      <div className="min-w-0">
        <p className="sg-label text-m-mute">
          {String(i + 2).padStart(2, "0")} / {String(total + 1).padStart(2, "0")} · {p.category}
        </p>
        <h3 className="mt-3 font-display text-4xl font-bold tracking-[-0.035em] text-m-fg">{p.title}</h3>
        <p className="mt-3 text-[16px] leading-relaxed text-m-fg/85">{p.summary}</p>
        <ul className="mt-4 space-y-2">
          {p.points.map((pt) => (
            <li key={pt} className="flex gap-2.5 text-[14px] leading-relaxed text-m-mute">
              <span className="sg-fill mt-2 size-1.5 shrink-0 rounded-full" />
              {pt}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap gap-2">
          {p.facts.map((f) => (
            <span key={f.label} className="rounded-xl bg-m-violet/10 px-3 py-1.5 text-[13px] font-semibold text-m-fg">
              {f.value} <span className="font-normal text-m-mute">· {f.label}</span>
            </span>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-1.5">
          {p.stack.map((s) => (
            <Badge key={s} variant="neutral" size="sm">
              {s}
            </Badge>
          ))}
        </div>
        {p.link && (
          <a href={p.link.href} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-semibold text-m-fg hover:text-m-violet">
            {p.link.label} <ArrowUpRight className="size-4" />
          </a>
        )}
      </div>
    </div>
  );
}

export function Work({ projects }: { projects: Project[] }) {
  const [featured, ...rest] = projects;
  return (
    <>
      <BankXL p={featured} />
      <Reveal className="mt-5">
        <Card className="overflow-hidden">
          <Carousel loop aria-label="More projects">
            <div className="flex items-center justify-between border-b m-hair px-5 py-3 sm:px-8">
              <p className="sg-label text-m-mute">More projects</p>
              <div className="flex items-center gap-2">
                <CarouselDots />
                <CarouselPrevious />
                <CarouselNext />
              </div>
            </div>
            <CarouselContent>
              {rest.map((p, i) => (
                <CarouselItem key={p.title}>
                  <ProjectSlide p={p} i={i} total={rest.length} />
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </Card>
      </Reveal>
    </>
  );
}
