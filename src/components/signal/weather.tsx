"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Cloud, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSun, Moon, Sun, type LucideIcon } from "lucide-react";
import { createElement, useEffect, useMemo, useRef, useState } from "react";

/* ─────────────────────────── Weather model ─────────────────────────── */

export type Kind = "clear" | "partly" | "cloudy" | "fog" | "rain" | "storm";
export type Scene = { kind: Kind; night: boolean; temp: number | null; label: string; live: boolean };

const LAT = 19.076;
const LON = 72.8777;
const CACHE = "wx-mumbai-v1";
const TTL = 20 * 60 * 1000;

function fromCode(code: number, night: boolean): { kind: Kind; label: string } {
  if (code === 0) return { kind: "clear", label: night ? "Clear" : "Sunny" };
  if (code === 1) return { kind: "clear", label: "Mostly clear" };
  if (code === 2) return { kind: "partly", label: "Partly cloudy" };
  if (code === 3) return { kind: "cloudy", label: "Overcast" };
  if (code === 45 || code === 48) return { kind: "fog", label: "Hazy" };
  if (code >= 51 && code <= 57) return { kind: "rain", label: "Drizzle" };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { kind: "rain", label: "Rain" };
  if (code >= 95) return { kind: "storm", label: "Thunderstorm" };
  return { kind: "cloudy", label: "Cloudy" };
}

/** Day or night in Mumbai by the clock, used until (or if) the live weather loads. */
function mumbaiNight() {
  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()));
  return h < 6 || h >= 19;
}

/** Current Mumbai weather from Open-Meteo (free, no key), cached for 20 minutes. */
export function useMumbaiWeather(): Scene | null {
  const [scene, setScene] = useState<Scene | null>(null);
  useEffect(() => {
    let dead = false;
    const night = mumbaiNight();
    const fallback: Scene = { kind: "clear", night, temp: null, label: night ? "Clear" : "Sunny", live: false };

    const load = async () => {
      try {
        const hit = sessionStorage.getItem(CACHE);
        if (hit) {
          const { at, scene } = JSON.parse(hit) as { at: number; scene: Scene };
          if (Date.now() - at < TTL) return !dead && setScene(scene);
        }
      } catch {}
      try {
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,weather_code,is_day&timezone=Asia%2FKolkata`
        );
        if (!res.ok) throw new Error(String(res.status));
        const { current } = (await res.json()) as { current: { temperature_2m: number; weather_code: number; is_day: number } };
        const n = current.is_day === 0;
        const scene: Scene = { ...fromCode(current.weather_code, n), night: n, temp: Math.round(current.temperature_2m), live: true };
        if (dead) return;
        setScene(scene);
        try {
          sessionStorage.setItem(CACHE, JSON.stringify({ at: Date.now(), scene }));
        } catch {}
      } catch {
        if (!dead) setScene((s) => s ?? fallback);
      }
    };

    // Give the live weather a moment before falling back to the clock.
    const wait = window.setTimeout(() => setScene((s) => s ?? fallback), 1200);
    load();
    const id = window.setInterval(load, TTL);
    return () => {
      dead = true;
      window.clearTimeout(wait);
      window.clearInterval(id);
    };
  }, []);
  return scene;
}

/** Scenes a visitor can flip through to preview, after the live one. */
export const PREVIEWS: Omit<Scene, "temp" | "live">[] = [
  { kind: "clear", night: false, label: "Sunny" },
  { kind: "partly", night: false, label: "Partly cloudy" },
  { kind: "rain", night: false, label: "Rain" },
  { kind: "storm", night: false, label: "Thunderstorm" },
  { kind: "fog", night: false, label: "Hazy" },
  { kind: "clear", night: true, label: "Clear night" },
  { kind: "rain", night: true, label: "Rainy night" },
];

function sceneIcon(s: Pick<Scene, "kind" | "night">): LucideIcon {
  if (s.kind === "storm") return CloudLightning;
  if (s.kind === "rain") return CloudRain;
  if (s.kind === "fog") return CloudFog;
  if (s.kind === "cloudy") return Cloud;
  if (s.kind === "partly") return s.night ? CloudMoon : CloudSun;
  return s.night ? Moon : Sun;
}

export function WeatherIcon({ scene, className }: { scene: Scene; className?: string }) {
  return createElement(sceneIcon(scene), { className, "aria-hidden": true });
}

function skyKey(s: Pick<Scene, "kind" | "night">) {
  if (s.night) return s.kind === "rain" || s.kind === "storm" ? "rain-night" : s.kind === "cloudy" || s.kind === "fog" ? "cloudy-night" : "clear-night";
  return s.kind === "partly" ? "clear-day" : `${s.kind}-day`;
}

/* ─────────────────────────── Deterministic bits ─────────────────────────── */

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

const STARS = (() => {
  const r = rng(7);
  return Array.from({ length: 70 }, () => ({ x: r() * 100, y: r() * 62, s: r() < 0.15 ? 2.5 : r() < 0.5 ? 1.6 : 1.1, d: r() * 5, t: 2.5 + r() * 3 }));
})();

type Building = { x: number; w: number; h: number; windows: { x: number; y: number }[] };
const CITY: Building[] = (() => {
  const r = rng(42);
  const out: Building[] = [];
  let x = 560;
  while (x < 1600) {
    const w = 34 + Math.round(r() * 46);
    const tall = r() < 0.18;
    const h = tall ? 92 + r() * 40 : 34 + r() * 52;
    const windows: { x: number; y: number }[] = [];
    for (let wy = 160 - h + 10; wy < 150; wy += 11)
      for (let wx = x + 6; wx < x + w - 8; wx += 9) if (r() < 0.22) windows.push({ x: wx, y: wy });
    out.push({ x, w, h, windows });
    x += w + (r() < 0.3 ? 6 : 0);
  }
  return out;
})();

/* ─────────────────────────── Sky layers ─────────────────────────── */

function Clouds({ count, dense }: { count: number; dense: boolean }) {
  const list = useMemo(() => {
    const r = rng(dense ? 11 : 3);
    return Array.from({ length: count }, (_, i) => ({
      top: (dense ? 2 : 6) + r() * (dense ? 20 : 26),
      scale: 0.6 + r() * (dense ? 1.1 : 0.7),
      dur: 70 + r() * 60,
      delay: -r() * 130,
      op: 0.55 + r() * 0.45,
      i,
    }));
  }, [count, dense]);
  return (
    <>
      {list.map((c) => (
        <div
          key={c.i}
          className="wx-cloud"
          style={{ ["--x" as string]: `${(c.i * 37) % 85}%`, top: `${c.top}%`, animationDuration: `${c.dur}s`, animationDelay: `${c.delay}s`, opacity: c.op }}
        >
          <svg viewBox="0 0 200 80" style={{ width: 220 * c.scale }} aria-hidden>
            <rect x="14" y="44" width="172" height="34" rx="17" />
            <circle cx="62" cy="42" r="24" />
            <circle cx="104" cy="32" r="31" />
            <circle cx="146" cy="46" r="20" />
          </svg>
        </div>
      ))}
    </>
  );
}

function Rain({ heavy }: { heavy: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const fit = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    const n = Math.round((w / 1200) * (heavy ? 260 : 150));
    const drops = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, l: 10 + Math.random() * 16, v: 9 + Math.random() * 8, z: 0.4 + Math.random() * 0.6 }));
    const wind = heavy ? 2.6 : 1.4;
    const color = getComputedStyle(canvas).color;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = color;
      ctx.lineCap = "round";
      for (const d of drops) {
        ctx.globalAlpha = d.z;
        ctx.lineWidth = d.z * 1.3;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - wind * (d.l / d.v), d.y + d.l);
        ctx.stroke();
      }
    };
    const step = () => {
      for (const d of drops) {
        d.y += d.v * d.z * 1.4;
        d.x -= wind * d.z * 0.5;
        if (d.y > h) {
          d.y = -d.l;
          d.x = Math.random() * (w + 60);
        }
      }
      draw();
      raf = visible ? requestAnimationFrame(step) : 0;
    };
    if (reduce) draw();
    else raf = requestAnimationFrame(step);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf && !reduce) raf = requestAnimationFrame(step);
    });
    io.observe(canvas);
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [heavy, reduce]);
  return <canvas ref={ref} className="wx-rain absolute inset-0 h-full w-full" aria-hidden />;
}

function Lightning() {
  const [n, setN] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    let t = 0;
    const arm = () => {
      t = window.setTimeout(() => {
        setN((k) => k + 1);
        arm();
      }, 4500 + Math.random() * 7000);
    };
    arm();
    return () => window.clearTimeout(t);
  }, [reduce]);
  return n ? <div key={n} className="wx-flash" aria-hidden /> : null;
}

function City({ night }: { night: boolean }) {
  return (
    <svg className="wx-city" viewBox="0 0 1600 160" preserveAspectRatio="xMidYMax slice" aria-hidden>
      {/* A cable-stayed sea bridge, then the skyline */}
      <g className="wx-city-fill">
        <rect x="80" y="128" width="470" height="6" />
        {[220, 410].map((px) => (
          <g key={px}>
            <path d={`M${px - 5} 134 L${px - 2} 44 L${px + 2} 44 L${px + 5} 134 Z`} />
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <g key={k}>
                <line x1={px} y1={50 + k * 4} x2={px - 30 - k * 20} y2={128} strokeWidth="1" />
                <line x1={px} y1={50 + k * 4} x2={px + 30 + k * 20} y2={128} strokeWidth="1" />
              </g>
            ))}
          </g>
        ))}
        <rect x="0" y="146" width="1600" height="14" />
        {CITY.map((b) => (
          <rect key={b.x} x={b.x} y={160 - b.h} width={b.w} height={b.h} />
        ))}
      </g>
      <g className="wx-windows" style={{ opacity: night ? 1 : 0 }}>
        {CITY.flatMap((b) => b.windows.map((w) => <rect key={`${w.x}-${w.y}`} x={w.x} y={w.y} width="4" height="5" rx="0.6" />))}
      </g>
    </svg>
  );
}

/** Full-bleed sky behind the hero: gradient, sun or moon and stars, clouds, rain, fog and a skyline. */
export function WeatherSky({ scene }: { scene: Scene | null }) {
  const key = scene ? skyKey(scene) : "none";
  const kind = scene?.kind;
  const night = !!scene?.night;
  const clouds = kind === "clear" ? (night ? 1 : 2) : kind === "partly" ? 5 : kind === "fog" ? 0 : 7;
  return (
    <div className="wx pointer-events-none absolute inset-0 -z-10 overflow-hidden" data-night={night || undefined} data-kind={kind}>
      <AnimatePresence initial={false}>
        <motion.div
          key={key}
          className={`wx-sky wx-sky--${key}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
        />
      </AnimatePresence>

      {scene && (
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={`${kind}-${night}`}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
          >
            {night && kind !== "rain" && kind !== "storm" && (
              <div className="absolute inset-0">
                {STARS.map((s, i) => (
                  <span
                    key={i}
                    className="wx-star"
                    style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `${s.d}s`, animationDuration: `${s.t}s`, opacity: kind === "cloudy" || kind === "fog" ? 0.35 : undefined }}
                  />
                ))}
              </div>
            )}
            {!night && (kind === "clear" || kind === "partly") && <div className="wx-sun" />}
            {night && kind !== "rain" && kind !== "storm" && <div className="wx-moon" />}
            {clouds > 0 && <Clouds count={clouds} dense={kind === "cloudy" || kind === "rain" || kind === "storm"} />}
            {kind === "fog" && (
              <>
                <div className="wx-fog" style={{ top: "18%" }} />
                <div className="wx-fog" style={{ top: "42%", animationDuration: "70s", animationDirection: "reverse" }} />
                <div className="wx-fog" style={{ top: "64%", animationDuration: "55s" }} />
              </>
            )}
            {(kind === "rain" || kind === "storm") && <Rain heavy={kind === "storm"} />}
            {kind === "storm" && <Lightning />}
          </motion.div>
        </AnimatePresence>
      )}

      <City night={night} />
    </div>
  );
}

/* ─────────────────────────── The weather cat ─────────────────────────── */

type Pose = "sleep" | "sit" | "stargaze" | "umbrella";

function poseFor(s: Pick<Scene, "kind" | "night">): Pose {
  if (s.kind === "rain" || s.kind === "storm") return "umbrella";
  if (s.night) return s.kind === "clear" ? "stargaze" : "sleep";
  return s.kind === "clear" || s.kind === "partly" ? "sleep" : "sit";
}

const LINES: Record<Pose, string> = {
  sleep: "Napping in the sun",
  sit: "Waiting for the sun",
  stargaze: "Counting stars",
  umbrella: "Staying dry",
};

function Ear({ flip }: { flip?: boolean }) {
  return (
    <g transform={flip ? "matrix(-1 0 0 1 140 0)" : undefined}>
      <path className="cat-fur" d="M46 34 Q44 12 49 10 Q54 9 66 23 Z" />
      <path className="cat-pink" d="M50.5 27 Q49.5 17 51.5 16 Q54 16 60 23 Z" />
    </g>
  );
}

/** Head drawn around (70, 40); `eyes` decides the mood. */
function Head({ eyes }: { eyes: "closed" | "open" | "up" | "wide" }) {
  const r = eyes === "wide" ? 6 : 5;
  const up = eyes === "up" || eyes === "wide";
  return (
    <>
      <Ear />
      <Ear flip />
      <ellipse className="cat-fur" cx="70" cy="40" rx="27" ry="21.5" />
      <path className="cat-stripe" d="M70 19.5 V28 M61.5 21 L63 27.5 M78.5 21 L77 27.5 M44 40 H50 M45 46 L50.5 45 M96 40 H90 M95 46 L89.5 45" />
      <ellipse className="cat-cream" cx="70" cy="49.5" rx="12" ry="8.5" />
      <circle className="cat-blush" cx="53.5" cy="48" r="4" />
      <circle className="cat-blush" cx="86.5" cy="48" r="4" />
      {eyes === "closed" ? (
        <path className="cat-line" d="M54 40.5 Q59 45 64 40.5 M76 40.5 Q81 45 86 40.5" />
      ) : (
        <g className="cat-eyes">
          {[59, 81].map((x) => (
            <g key={x}>
              <ellipse className="cat-ink" cx={x} cy="39.5" rx={r} ry={r + 0.8} />
              <circle fill="#fff" cx={x + 1.6} cy={up ? 36.4 : 37.6} r="1.9" />
              {up && <circle fill="#fff" cx={x - 1.8} cy="40.6" r="0.9" />}
            </g>
          ))}
        </g>
      )}
      <path className="cat-nose" d="M67.4 45.4 H72.6 L70 48.4 Z" />
      <path className="cat-line" strokeWidth="1.5" d="M70 48.4 V50 M65.5 50.4 Q67.8 53 70 50 Q72.2 53 74.5 50.4" />
    </>
  );
}

function SleepingCat() {
  return (
    <>
      <g className="cat-breathe">
        <path className="cat-fur" d="M28 101 C22 68 54 54 82 55 C114 56 130 76 126 101 Z" />
        <path className="cat-stripe" d="M84 55.5 Q88 63 85 71 M98 58 Q102 66 98 74 M111 65 Q114 72 110 79" />
      </g>
      <path className="cat-tail" d="M121 93 C110 99 88 97 72 96" />
      <path className="cat-tail cat-tail-tip" d="M78 96.6 L72 96" />
      <g transform="translate(-27 37.5)">
        <Head eyes="closed" />
      </g>
      <g className="cat-zzz">
        <text x="62" y="44">z</text>
        <text x="73" y="31" style={{ animationDelay: "0.8s", fontSize: 17 }}>z</text>
        <text x="86" y="15" style={{ animationDelay: "1.6s", fontSize: 21 }}>Z</text>
      </g>
    </>
  );
}

function SittingCat({ pose }: { pose: Pose }) {
  const umbrella = pose === "umbrella";
  return (
    <>
      <g className="cat-swish">
        <path className="cat-tail" d="M92 94 C120 98 126 76 115 62" />
        <path className="cat-tail cat-tail-tip" d="M118.6 68 Q117.4 64.6 115 62" />
      </g>
      <path className="cat-fur" d="M43 101 C39 70 50 54 70 54 C90 54 101 70 97 101 Z" />
      <path className="cat-stripe" d="M45.5 76 L52 77.5 M44 85 L51 86 M94.5 76 L88 77.5 M96 85 L89 86" />
      <ellipse className="cat-cream" cx="70" cy="80" rx="13" ry="17" />
      <ellipse className="cat-cream" cx="60" cy="97" rx="9.5" ry="5" />
      <ellipse className="cat-cream" cx="80" cy="97" rx="9.5" ry="5" />
      <g className={pose === "stargaze" ? "cat-look-up" : "cat-head"}>
        <Head eyes={pose === "stargaze" ? "up" : umbrella ? "wide" : "open"} />
      </g>
      {umbrella && (
        <g className="cat-umbrella">
          <path className="cat-pole" d="M103 -24 V84 q0 6 -5.5 6" />
          <path className="cat-canopy" d="M36 2 C42 -42 164 -42 170 2 Q159 -6 147.5 2 Q136 -6 125 2 Q114 -6 103 2 Q92 -6 81 2 Q70 -6 58.5 2 Q47 -6 36 2 Z" transform="translate(-14 0)" />
          <path className="cat-canopy-shade" d="M67 2 Q68 -24 89 -31 Q110 -24 111 2 Q100 -6 89 2 Q78 -6 67 2 Z" />
          <path className="cat-fur" d="M88 66 Q98 62 107 66 Q109 73 102 74 Q94 74 88 77 Z" />
        </g>
      )}
    </>
  );
}

/** A small original cat that sits on the hero's divider and reacts to the weather. */
export function WeatherCat({ scene, onClick }: { scene: Scene; onClick: () => void }) {
  const pose = poseFor(scene);
  const line = scene.night && pose === "sleep" ? "Fast asleep" : LINES[pose];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${line}. Change the weather`}
      title={`${line} · click to change the weather`}
      data-night={scene.night || undefined}
      className="wx-cat relative block h-[70px] w-[104px] cursor-pointer outline-none md:h-[96px] md:w-[148px]"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.svg
          key={pose}
          viewBox="0 -36 160 138"
          className="absolute bottom-0 left-0 w-full overflow-visible"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 6 }}
          transition={{ duration: 0.3 }}
          aria-hidden
        >
          {pose === "sleep" ? <SleepingCat /> : <SittingCat pose={pose} />}
        </motion.svg>
      </AnimatePresence>
    </button>
  );
}
