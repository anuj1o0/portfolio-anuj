import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="relative isolate grid min-h-screen place-items-center overflow-hidden px-6">
      <div className="sg-grid pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(60%_60%_at_50%_45%,black,transparent)]" />
      <div className="text-center">
        <p className="sg-label text-m-mute">404 · Off the map</p>
        <h1 className="mt-6 font-display text-[clamp(5rem,22vw,13rem)] font-bold leading-[0.84] tracking-[-0.06em] text-m-fg">
          Lost<span className="sg-ink">.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-sm text-[15px] leading-relaxed text-m-mute">
          This page isn&apos;t on the route. The way back is below.
        </p>
        <Link
          href="/"
          className="sg-ghost mt-8 inline-flex h-12 items-center gap-2 rounded-[15px] px-6 text-[15px] font-semibold text-m-fg"
        >
          ← Back home
        </Link>
      </div>
    </main>
  );
}
