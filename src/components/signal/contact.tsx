"use client";

import { BrandIcon } from "@/components/icons";
import { CoolButton } from "@/components/wensity/cool-button";
import { CopyButton } from "@/components/wensity/copy-button";
import { LineFillText } from "@/components/wensity/line-fill-text";
import type { Social } from "@/data/resume";
import { ArrowUp, ArrowUpRight, Check, FileText, Loader2, Mail, Phone, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useNotify } from "./toasts";
import { Card, Reveal } from "./ui";

type Status = "idle" | "sending" | "sent" | "error";

const field =
  "w-full rounded-2xl border m-hair bg-m-raise/70 px-4 text-[15px] text-m-fg outline-none transition-[border-color,box-shadow] placeholder:text-m-mute/70 focus:border-m-violet/60 focus:shadow-[0_0_0_4px_rgb(var(--m-violet)/0.12)]";

/** Sends the message to my inbox through FormSubmit; no backend needed. */
function MessageForm({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const notify = useNotify();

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
      notify("Message sent", "Thanks! I'll reply by email.");
    } catch {
      setStatus("error");
    }
  };

  if (status === "sent")
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 text-center" role="status">
        <span className="sg-fill grid size-14 place-items-center rounded-full text-white">
          <Check className="size-7" strokeWidth={2.6} />
        </span>
        <p className="font-display text-2xl font-bold text-m-fg">Message sent.</p>
        <p className="text-[14.5px] text-m-mute">Thanks for reaching out. I&apos;ll reply by email.</p>
        <button type="button" onClick={() => setStatus("idle")} className="mt-1 text-[13.5px] font-semibold text-m-violet hover:underline">
          Send another
        </button>
      </div>
    );

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="sr-only">Your name</span>
          <input name="name" required autoComplete="name" placeholder="Your name" className={`${field} h-12`} />
        </label>
        <label className="block">
          <span className="sr-only">Your email</span>
          <input name="email" type="email" required autoComplete="email" placeholder="you@company.com" className={`${field} h-12`} />
        </label>
      </div>
      <label className="block">
        <span className="sr-only">Message</span>
        <textarea name="message" required rows={5} placeholder="Tell me about your project, role or idea…" className={`${field} resize-none py-3`} />
      </label>
      <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <CoolButton as="button" type="submit" disabled={status === "sending"} className="whitespace-nowrap text-[15px] font-semibold">
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            {status === "sending" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            {status === "sending" ? "Sending…" : "Send message"}
          </span>
        </CoolButton>
        {status === "error" ? (
          <p className="text-[13.5px] font-medium text-[#e5484d]" role="alert">
            That didn&apos;t send. Please email me directly instead.
          </p>
        ) : (
          <p className="text-[13px] text-m-mute">Goes straight to my inbox.</p>
        )}
      </div>
    </form>
  );
}

export function Contact({ email, phone, resume, note, socials }: { email: string; phone: string; resume: string; note: string; socials: Social[] }) {
  const notify = useNotify();
  const rows = [
    ...socials.map((s) => ({ key: s.name, label: s.name, sub: `@${s.handle}`, href: s.url, icon: <BrandIcon name={s.name} className="size-4" />, external: true })),
    { key: "resume", label: "Resume", sub: "PDF, one page", href: resume, icon: <FileText className="size-4" />, external: true },
    { key: "phone", label: "Phone", sub: phone, href: `tel:${phone.replace(/\s/g, "")}`, icon: <Phone className="size-4" />, external: false },
  ];

  return (
    <Reveal>
      <Card lit className="grid overflow-hidden lg:grid-cols-[1.25fr_1fr]">
        <div className="relative p-5 sm:p-8 lg:p-10">
          <div className="pointer-events-none absolute -left-20 -top-24 h-72 w-96 rounded-full bg-[radial-gradient(closest-side,rgb(var(--m-violet)/0.18),transparent)]" />
          <p className="relative max-w-md text-[16px] leading-relaxed text-m-mute">{note}</p>
          <div className="relative mt-7">
            <MessageForm email={email} />
          </div>
        </div>

        <aside className="border-t m-hair bg-m-raise/40 p-5 sm:p-8 lg:border-l lg:border-t-0">
          <p className="sg-label text-m-mute">Or reach me directly</p>
          <div className="mt-4 rounded-2xl border m-hair bg-m-panel p-3">
            <div className="flex items-center gap-3">
              <span className="sg-fill grid size-10 shrink-0 place-items-center rounded-xl text-white">
                <Mail className="size-4" />
              </span>
              <a href={`mailto:${email}`} className="min-w-0 flex-1 truncate text-[14.5px] font-semibold text-m-fg hover:text-m-violet">
                {email}
              </a>
              <CopyButton value={email} variant="icon" appearance="ghost" size="sm" onCopied={() => notify("Email copied", email)} />
            </div>
          </div>
          <ul className="mt-3 divide-y divide-m-line/[0.07]">
            {rows.map((r) => (
              <li key={r.key}>
                <a
                  href={r.href}
                  {...(r.external ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="group flex items-center gap-3 rounded-xl px-1 py-3.5 transition-colors hover:bg-m-line/[0.03]"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl border m-hair text-m-fg">{r.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] font-semibold text-m-fg">{r.label}</span>
                    <span className="block truncate text-[12.5px] text-m-mute">{r.sub}</span>
                  </span>
                  <ArrowUpRight className="size-4 text-m-mute transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-m-violet" />
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </Card>
    </Reveal>
  );
}

export function Footer({ name }: { name: string }) {
  return (
    <footer className="relative mx-auto max-w-6xl px-5 pb-28 pt-12 md:px-8 md:pb-12">
      <p className="font-display text-[clamp(3.4rem,13vw,10rem)] font-bold leading-[0.88] tracking-[-0.055em] text-m-fg">
        <LineFillText text="Let's talk." className="text-m-violet" />
      </p>
      <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t m-hair pt-6 text-[13px] text-m-mute sm:flex-row sm:items-center">
        <span suppressHydrationWarning>
          © {new Date().getFullYear()} {name} · Built with Next.js, Tailwind CSS and Wensity UI
        </span>
        <a href="#about" className="inline-flex items-center gap-1.5 font-semibold text-m-fg hover:text-m-violet">
          Back to top <ArrowUp className="size-3.5" />
        </a>
      </div>
    </footer>
  );
}
