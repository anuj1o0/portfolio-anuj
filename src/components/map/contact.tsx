"use client";

import { BrandIcon } from "@/components/icons";
import { CopyButton } from "@/components/wensity/copy-button";
import { LineFillText } from "@/components/wensity/line-fill-text";
import type { Social } from "@/data/resume";
import { ArrowUp, ArrowUpRight, Check, FileText, Loader2, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { notify } from "./toast";
import { Reveal } from "./ui";

type Status = "idle" | "sending" | "sent" | "error";

const input =
  "w-full bg-transparent text-[15px] font-semibold text-m-fg outline-none placeholder:font-medium placeholder:text-m-mute/70";

function Row({ dot, children }: { dot: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border m-hair bg-m-raise px-3.5 py-3 transition-colors focus-within:border-m-route/60">
      <span className="grid size-6 shrink-0 place-items-center">{dot}</span>
      {children}
    </div>
  );
}

/** A route planner that sends the message to my inbox through FormSubmit. */
function Planner({ email, name, city }: { email: string; name: string; city: string }) {
  const [status, setStatus] = useState<Status>("idle");

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (data._honey) return;
    setStatus("sending");
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${email}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name: data.name, email: data.email, message: data.message, _subject: `Portfolio message from ${data.name}`, _template: "table" }),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setStatus("sent");
      notify("Message sent. You'll hear back soon.");
    } catch {
      setStatus("error");
    }
  };

  if (status === "sent")
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 text-center" role="status">
        <span className="grid size-14 place-items-center rounded-full bg-m-sign text-white">
          <Check className="size-7" strokeWidth={3} />
        </span>
        <p className="font-display text-2xl font-black text-m-fg">Message delivered.</p>
        <p className="text-[14.5px] text-m-mute">Thanks for reaching out. I&apos;ll reply by email.</p>
        <button type="button" onClick={() => setStatus("idle")} className="mt-2 text-[13.5px] font-bold text-m-route hover:underline">
          Send another
        </button>
      </div>
    );

  return (
    <form onSubmit={onSubmit} className="relative">
      <div className="relative space-y-2.5">
        <span className="absolute bottom-[calc(50%+6px)] left-[26px] top-[40px] border-l-2 border-dotted border-m-mute/40" aria-hidden />
        <Row dot={<span className="size-3.5 rounded-full border-[3px] border-m-sign bg-m-panel" />}>
          <label className="flex-1">
            <span className="sr-only">Your name</span>
            <input name="name" required autoComplete="name" placeholder="Your name" className={input} />
          </label>
        </Row>
        <Row dot={<Mail className="size-4 text-m-mute" />}>
          <label className="flex-1">
            <span className="sr-only">Your email</span>
            <input name="email" type="email" required autoComplete="email" placeholder="Your email" className={input} />
          </label>
        </Row>
        <Row dot={<MapPin className="size-5 fill-m-route text-m-route [&>circle]:fill-white [&>circle]:stroke-white" />}>
          <span className="flex-1 text-[15px] font-bold text-m-fg">
            {name} <span className="font-medium text-m-mute">· {city}</span>
          </span>
        </Row>
      </div>
      <label className="mt-2.5 block">
        <span className="sr-only">Message</span>
        <textarea
          name="message"
          required
          rows={4}
          placeholder="What are you working on?"
          className="w-full resize-none rounded-2xl border m-hair bg-m-raise px-4 py-3 text-[15px] text-m-fg outline-none transition-colors placeholder:text-m-mute/70 focus:border-m-route/60"
        />
      </label>
      <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={status === "sending"} className="m-go inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-black">
          {status === "sending" ? <Loader2 className="size-4 animate-spin" /> : <Navigation className="size-4 fill-current" />}
          {status === "sending" ? "Routing…" : "Start"}
        </button>
        {status === "error" ? (
          <p className="text-[13.5px] font-semibold text-[#e5484d]" role="alert">
            That didn&apos;t send. Please email me directly instead.
          </p>
        ) : (
          <p className="text-[13px] text-m-mute">Goes straight to my inbox.</p>
        )}
      </div>
    </form>
  );
}

export function Contact({
  email,
  phone,
  resume,
  note,
  socials,
  name,
  city,
}: {
  email: string;
  phone: string;
  resume: string;
  note: string;
  socials: Social[];
  name: string;
  city: string;
}) {
  const places = [
    ...socials.map((s) => ({ key: s.name, label: s.name, sub: `@${s.handle}`, href: s.url, icon: <BrandIcon name={s.name} className="size-4" /> })),
    { key: "resume", label: "Resume", sub: "PDF, one page", href: resume, icon: <FileText className="size-4" /> },
    { key: "phone", label: "Phone", sub: phone, href: `tel:${phone.replace(/\s/g, "")}`, icon: <Phone className="size-4" /> },
  ];

  return (
    <Reveal>
      <div className="m-panel grid overflow-hidden lg:grid-cols-[1.15fr_1fr]">
        <div className="p-5 sm:p-8">
          <p className="max-w-md text-[15.5px] leading-relaxed text-m-mute">{note}</p>
          <div className="mt-6">
            <Planner email={email} name={name} city={city} />
          </div>
        </div>

        <aside className="border-t m-hair bg-m-raise/60 p-5 sm:p-8 lg:border-l lg:border-t-0">
          <p className="m-label text-m-mute">Saved places</p>
          <div className="mt-4 rounded-2xl border m-hair bg-m-panel p-3">
            <div className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-m-route text-white dark:text-[#04121c]">
                <Mail className="size-4" />
              </span>
              <a href={`mailto:${email}`} className="min-w-0 flex-1 truncate text-[14.5px] font-bold text-m-fg hover:text-m-route">
                {email}
              </a>
            </div>
            <div className="mt-3 flex gap-2">
              <CopyButton
                value={email}
                variant="label"
                appearance="ghost"
                size="sm"
                tone="blue"
                labels={{ copy: "Copy", copied: "Copied" }}
                onCopied={() => notify("Email copied")}
              />
              <a href={`mailto:${email}`} className="m-ghost inline-flex h-8 items-center gap-1 rounded-full px-3 text-[13px] font-bold text-m-fg">
                Write <ArrowUpRight className="size-3.5" />
              </a>
            </div>
          </div>
          <ul className="mt-3 divide-y divide-m-line/[0.08]">
            {places.map((p) => (
              <li key={p.key}>
                <a
                  href={p.href}
                  target={p.key === "phone" ? undefined : "_blank"}
                  rel={p.key === "phone" ? undefined : "noreferrer"}
                  className="group flex items-center gap-3 rounded-xl px-1 py-3 transition-colors hover:bg-m-line/[0.03]"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-m-line/[0.06] text-m-fg">{p.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] font-bold text-m-fg">{p.label}</span>
                    <span className="block truncate text-[12.5px] text-m-mute">{p.sub}</span>
                  </span>
                  <ArrowUpRight className="size-4 text-m-mute transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-m-route" />
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </Reveal>
  );
}

/** The end of the drive. */
export function Arrival({ name }: { name: string }) {
  return (
    <footer className="relative mx-auto max-w-6xl px-5 pb-12 pt-10 md:px-8">
      <div className="flex items-center gap-3">
        <span className="h-6 w-6 bg-[conic-gradient(#111_0_25%,#fff_0_50%,#111_0_75%,#fff_0)] bg-[length:12px_12px] ring-1 ring-m-line/20" aria-hidden />
        <span className="m-label text-m-mute">Destination reached</span>
      </div>
      <p className="mt-4 font-display text-[clamp(3rem,11vw,9rem)] font-black leading-[0.9] tracking-[-0.05em] text-m-fg">
        <LineFillText text="You have arrived." className="text-m-route" />
      </p>
      <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t m-hair pt-6 text-[13px] text-m-mute sm:flex-row sm:items-center">
        <span suppressHydrationWarning>
          © {new Date().getFullYear()} {name} · Built with Next.js, Tailwind CSS and Wensity UI
        </span>
        <a href="#about" className="inline-flex items-center gap-1.5 font-bold text-m-fg hover:text-m-route">
          Back to start <ArrowUp className="size-3.5" />
        </a>
      </div>
    </footer>
  );
}
