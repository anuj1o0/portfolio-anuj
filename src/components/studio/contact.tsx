"use client";

import { BrandIcon } from "@/components/icons";
import { CopyButton } from "@/components/wensity/copy-button";
import type { Social } from "@/data/resume";
import { ArrowUpRight, Check, Loader2, Phone, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { notify } from "./island";
import { BlurIn } from "./primitives";

type Status = "idle" | "sending" | "sent" | "error";

const field =
  "w-full rounded-xl border s-hairline bg-s-line/[0.03] px-3.5 text-[14px] text-s-fg outline-none transition-colors placeholder:text-s-mute/60 focus:border-[#e8452f]/60 focus:bg-s-line/[0.05]";

/** Sends the message to the inbox through FormSubmit; no backend needed. */
function MessageForm({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>("idle");

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setStatus("sending");
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${email}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...data, _subject: `Portfolio message from ${data.name}`, _template: "table" }),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setStatus("sent");
      notify("Message sent");
    } catch {
      setStatus("error");
    }
  };

  if (status === "sent")
    return (
      <div className="flex flex-col items-start gap-2 rounded-2xl border s-hairline bg-s-line/[0.03] p-5" role="status">
        <span className="inline-flex size-8 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
          <Check className="size-4" />
        </span>
        <p className="text-[15px] font-medium text-s-fg">Thanks, your message is on its way.</p>
        <button type="button" onClick={() => setStatus("idle")} className="text-[13px] text-s-mute underline-offset-4 hover:underline">
          Send another
        </button>
      </div>
    );

  return (
    <form onSubmit={onSubmit} className="space-y-2.5">
      <div className="grid gap-2.5 sm:grid-cols-2">
        <label className="block">
          <span className="sr-only">Your name</span>
          <input name="name" required autoComplete="name" placeholder="Your name" className={`${field} h-11`} />
        </label>
        <label className="block">
          <span className="sr-only">Your email</span>
          <input name="email" type="email" required autoComplete="email" placeholder="Your email" className={`${field} h-11`} />
        </label>
      </div>
      <label className="block">
        <span className="sr-only">Message</span>
        <textarea name="message" required rows={4} placeholder="What are you working on?" className={`${field} resize-none py-3`} />
      </label>
      <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={status === "sending"}
          className="btn-gloss inline-flex h-10 items-center gap-2 rounded-[12px] px-4 text-[14px] font-medium"
        >
          {status === "sending" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
        {status === "error" && (
          <p className="text-[13px] text-[#e8452f]" role="alert">
            That didn&apos;t send. Please email me directly instead.
          </p>
        )}
      </div>
    </form>
  );
}

export function ContactCard({ email, phone, note, socials }: { email: string; phone: string; note: string; socials: Social[] }) {
  const rows = [
    ...socials.map((s) => ({ key: s.name, label: s.name, sub: `@${s.handle}`, href: s.url, icon: <BrandIcon name={s.name} className="size-4" />, external: true })),
    { key: "phone", label: "Phone", sub: phone, href: `tel:${phone.replace(/\s/g, "")}`, icon: <Phone className="size-4" strokeWidth={1.8} />, external: false },
  ];

  return (
    <BlurIn>
      <div className="bezel">
        <div className="bezel-inner grid overflow-hidden md:grid-cols-[1.3fr_1fr]">
          <div className="relative min-w-0 p-6 md:p-10">
            <div className="pointer-events-none absolute -left-16 -top-20 h-64 w-96 rounded-full bg-[radial-gradient(closest-side,rgba(205,28,24,0.16),transparent)]" />
            <p className="relative max-w-md text-[15px] leading-relaxed text-s-mute">{note}</p>

            <div className="relative mt-6 flex flex-wrap items-center gap-2 rounded-2xl border s-hairline bg-s-line/[0.03] p-2 pl-4">
              <a href={`mailto:${email}`} className="mr-auto min-w-0 truncate text-[15px] font-medium text-s-fg transition-colors hover:text-[#e8452f]">
                {email}
              </a>
              <CopyButton
                value={email}
                variant="label"
                appearance="ghost"
                size="sm"
                tone="green"
                labels={{ copy: "Copy", copied: "Copied" }}
                onCopied={() => notify("Email copied to clipboard")}
              />
              <a href={`mailto:${email}`} className="btn-gloss inline-flex h-9 items-center gap-1.5 rounded-[10px] px-3.5 text-[13px] font-medium">
                Write <ArrowUpRight className="size-3.5" />
              </a>
            </div>

            <div className="relative mt-6">
              <p className="mb-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-s-mute">Or send a message</p>
              <MessageForm email={email} />
            </div>
          </div>

          <ul className="divide-y divide-s-line/[0.07] border-t s-hairline md:border-l md:border-t-0">
            {rows.map((r) => (
              <li key={r.key}>
                <a
                  href={r.href}
                  {...(r.external ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="group flex items-center gap-4 px-6 py-5 transition-colors hover:bg-s-line/[0.03] md:px-8"
                >
                  <span className="inline-flex size-9 items-center justify-center rounded-[10px] border s-hairline text-s-fg">{r.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-medium text-s-fg">{r.label}</span>
                    <span className="block truncate font-mono text-[11px] text-s-mute">{r.sub}</span>
                  </span>
                  <ArrowUpRight className="size-4 text-s-mute transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#e8452f]" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </BlurIn>
  );
}

export function FooterLine({ name }: { name: string }) {
  return (
    <footer className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 pb-32 pt-10 text-[12px] text-s-mute sm:flex-row md:px-8">
      <span suppressHydrationWarning>
        © {new Date().getFullYear()} {name}
      </span>
      <span>Built with Next.js, Tailwind CSS and Wensity UI</span>
    </footer>
  );
}
