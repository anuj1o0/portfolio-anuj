"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { Minus, Navigation2, Plus } from "lucide-react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

export type Waypoint = { x: number; y: number; year: string; label: string; side?: "up" | "down" };

/** Small seeded random generator so the server and browser draw the same city. */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A smooth curve through every point (Catmull-Rom as cubic Béziers). */
function smooth(pts: { x: number; y: number }[]) {
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${p2.x} ${p2.y}`;
  }
  return d;
}

const COAST = "M0 0 H250 C300 120 205 230 262 340 S330 520 250 640 S292 860 228 1000 H0 Z";
const CREEK = "M250 372 C430 430 540 318 740 372 S1010 478 1190 404 S1460 300 1600 352";
const ARTERIALS = [
  "M262 70 C540 150 780 112 1010 210 S1410 250 1600 190",
  "M330 1000 C440 780 650 720 830 640 S1190 540 1600 580",
  "M1030 0 C1000 240 1080 420 1040 620 S1080 880 1120 1000",
  "M560 0 C590 260 540 470 620 700 S700 900 690 1000",
];
const HIGHWAY = "M262 520 C520 520 700 470 920 505 S1310 650 1600 735";
const PARKS = [
  { x: 470, y: 590, w: 150, h: 104 },
  { x: 1300, y: 770, w: 180, h: 120 },
  { x: 880, y: 150, w: 150, h: 92 },
  { x: 380, y: 120, w: 116, h: 86 },
  { x: 1420, y: 90, w: 130, h: 100 },
];

function useIsNarrow() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(max-width: 767px)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(max-width: 767px)").matches,
    () => false
  );
}

export function CityMap({
  points,
  avatar,
  className,
  viewBox: fixedViewBox,
  compact = false,
}: {
  points: Waypoint[];
  avatar: string;
  className?: string;
  viewBox?: string;
  compact?: boolean;
}) {
  const reduce = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const inView = useInView(svgRef, { margin: "0px" });
  const narrow = useIsNarrow();
  const [zoom, setZoom] = useState(1);

  const grid = useMemo(() => {
    const r = rng(7);
    const v: number[] = [];
    const h: number[] = [];
    for (let x = -500; x < 2100; x += 58 + r() * 40) v.push(Math.round(x));
    for (let y = -500; y < 1500; y += 52 + r() * 36) h.push(Math.round(y));
    return { v, h };
  }, []);

  const route = useMemo(() => smooth(points), [points]);
  const end = points[points.length - 1];

  // Moving traffic and the route car are SMIL animations: pause them when the
  // map is off screen, and never start them for reduced motion.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (reduce || !inView) svg.pauseAnimations();
    else svg.unpauseAnimations();
  }, [inView, reduce]);

  const viewBox = fixedViewBox ?? (narrow ? "660 215 920 690" : "0 0 1600 1000");

  return (
    <div className={className}>
      <svg
        ref={svgRef}
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full"
        role="img"
        aria-label="A city map with my route from university in 2022 to HERE Technologies in Mumbai today"
      >
        <defs>
          <clipPath id="avatar-clip">
            <circle cx={end.x} cy={end.y - 74} r="30" />
          </clipPath>
          <filter id="route-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>

        <motion.g
          animate={{ scale: zoom }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
          style={{ transformOrigin: `${end.x}px ${end.y}px`, transformBox: "view-box" }}
        >
          <rect x="-400" y="-400" width="2400" height="1800" className="fill-m-block" />

          {/* Side streets on a rotated grid */}
          <g transform="rotate(-14 800 500)">
            <g className="stroke-m-casing" strokeWidth="9">
              {grid.v.map((x) => (
                <line key={`cv${x}`} x1={x} y1={-500} x2={x} y2={1500} />
              ))}
              {grid.h.map((y) => (
                <line key={`ch${y}`} x1={-500} y1={y} x2={2100} y2={y} />
              ))}
            </g>
            <g className="stroke-m-road" strokeWidth="5.5">
              {grid.v.map((x) => (
                <line key={`v${x}`} x1={x} y1={-500} x2={x} y2={1500} />
              ))}
              {grid.h.map((y) => (
                <line key={`h${y}`} x1={-500} y1={y} x2={2100} y2={y} />
              ))}
            </g>
          </g>

          {PARKS.map((p) => (
            <rect key={p.x} x={p.x} y={p.y} width={p.w} height={p.h} rx="14" className="fill-m-park" />
          ))}

          {/* Sea and creek */}
          <path d={COAST} className="fill-m-water" />
          <path d={CREEK} fill="none" className="stroke-m-water" strokeWidth="30" strokeLinecap="round" />
          <text x="70" y="500" className="fill-m-mute" opacity="0.6" fontSize="15" letterSpacing="6" transform="rotate(-90 70 500)">
            ARABIAN SEA
          </text>

          {/* Main roads and the expressway */}
          <g fill="none" strokeLinecap="round">
            {ARTERIALS.map((d) => (
              <path key={`c${d}`} d={d} className="stroke-m-casing" strokeWidth="17" />
            ))}
            <path d={HIGHWAY} className="stroke-m-casing" strokeWidth="22" />
            {ARTERIALS.map((d) => (
              <path key={d} d={d} className="stroke-m-road" strokeWidth="12" />
            ))}
            <path d={HIGHWAY} className="stroke-m-amber" strokeOpacity="0.55" strokeWidth="16" />
          </g>

          {/* Traffic */}
          {[...ARTERIALS, HIGHWAY].map((d, i) => (
            <circle key={`t${i}`} r="4" className="fill-m-fg" opacity="0.5">
              <animateMotion dur={`${16 + i * 3}s`} repeatCount="indefinite" path={d} begin={`${-i * 2}s`} />
            </circle>
          ))}

          {/* The route */}
          <path d={route} fill="none" className="stroke-m-route" strokeWidth="18" strokeLinecap="round" opacity="0.35" filter="url(#route-glow)" />
          <path d={route} fill="none" stroke="white" strokeWidth="16" strokeLinecap="round" className="dark:stroke-[#0b1220]" />
          <motion.path
            d={route}
            fill="none"
            className="stroke-m-route"
            strokeWidth="10"
            strokeLinecap="round"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2.6, ease: [0.65, 0, 0.35, 1], delay: 0.4 }}
          />
          <path d={route} fill="none" stroke="white" strokeOpacity="0.55" strokeWidth="2.5" strokeDasharray="2 18" strokeLinecap="round" className="m-dash" />
          {!reduce && (
            <g>
              <circle r="7" fill="white" />
              <circle r="4" className="fill-m-route" />
              <animateMotion dur="9s" begin="3s" repeatCount="indefinite" path={route} rotate="auto" />
            </g>
          )}

          {/* Stops along the route */}
          {points.slice(0, -1).map((p, i) => {
            const up = (p.side ?? (i % 2 ? "up" : "down")) === "up";
            const text = `${p.year} · ${p.label}`;
            const w = text.length * 7.4 + 22;
            const ly = up ? p.y - 46 : p.y + 20;
            return (
              <motion.g
                key={p.label + p.year}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + (i / (points.length - 1)) * 2.4, duration: 0.5 }}
              >
                <circle cx={p.x} cy={p.y} r="11" fill="white" className="dark:fill-[#0b1220]" />
                <circle cx={p.x} cy={p.y} r="6.5" className="fill-m-route" />
                <rect x={p.x - w / 2} y={ly} width={w} height="27" rx="13.5" className="fill-m-panel stroke-m-line" strokeOpacity="0.12" />
                <text x={p.x} y={ly + 18} textAnchor="middle" fontSize="13" fontWeight="700" className="fill-m-fg">
                  {text}
                </text>
              </motion.g>
            );
          })}

          {/* You are here */}
          <g>
            <circle cx={end.x} cy={end.y} r="16" className="fill-m-route m-ping" style={{ transformOrigin: `${end.x}px ${end.y}px` }} />
            <circle cx={end.x} cy={end.y} r="13" fill="white" />
            <circle cx={end.x} cy={end.y} r="9" className="fill-m-route" />
            <path d={`M ${end.x - 15} ${end.y - 46} L ${end.x} ${end.y - 19} L ${end.x + 15} ${end.y - 46} Z`} className="fill-m-route" />
            <circle cx={end.x} cy={end.y - 74} r="36" className="fill-m-route" />
            <image href={avatar} x={end.x - 30} y={end.y - 104} width="60" height="60" clipPath="url(#avatar-clip)" preserveAspectRatio="xMidYMid slice" />
            <rect x={end.x - 200} y={end.y - 92} width="154" height="40" rx="12" className="fill-m-panel stroke-m-line" strokeOpacity="0.12" />
            <text x={end.x - 186} y={end.y - 75} fontSize="11" letterSpacing="1.5" className="fill-m-mute">
              YOU ARE HERE
            </text>
            <text x={end.x - 186} y={end.y - 59} fontSize="13" fontWeight="800" className="fill-m-fg">
              {end.year} · {end.label}
            </text>
          </g>
        </motion.g>
      </svg>

      {/* Map controls */}
      <div className={compact ? "absolute bottom-3 right-3 z-10 flex flex-col overflow-hidden rounded-xl m-glass" : "absolute bottom-4 right-4 z-10 flex flex-col overflow-hidden rounded-2xl m-glass md:bottom-auto md:right-6 md:top-1/2 md:-translate-y-1/2"}>
        <button type="button" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(2.2, z + 0.3))} className="grid size-9 place-items-center text-m-fg transition-colors hover:bg-m-line/5">
          <Plus className="size-4" />
        </button>
        <span className="mx-2 h-px bg-m-line/10" />
        <button type="button" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.7, z - 0.3))} className="grid size-9 place-items-center text-m-fg transition-colors hover:bg-m-line/5">
          <Minus className="size-4" />
        </button>
        <span className="mx-2 h-px bg-m-line/10" />
        <button type="button" aria-label="Recenter map" onClick={() => setZoom(1)} className="grid size-9 place-items-center text-m-route transition-colors hover:bg-m-line/5">
          <Navigation2 className="size-4 fill-current" />
        </button>
      </div>
    </div>
  );
}
