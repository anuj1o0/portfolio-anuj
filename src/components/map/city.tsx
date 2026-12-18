"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { Hand, Minus, Navigation2, Plus } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent } from "react";

type View = { x: number; y: number; k: number };
const HOME: View = { x: 0, y: 0, k: 1 };
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/** Keeps the city in frame: you can pan further the more you zoom in. */
const fit = (v: View): View => ({ k: v.k, x: clamp(v.x, -520 * v.k, 520 * v.k), y: clamp(v.y, -360 * v.k, 360 * v.k) });

export type Waypoint = { x: number; y: number; year: string; label: string; side?: "up" | "down" };
/** A trip shown as a little stack of photos on the map; clicking it opens the photos. */
export type MapTrip = { id: string; x: number; y: number; place: string; when: string; count: number; covers: string[] };

const CARD_W = 104;
const CARD_H = 126;
const TILT = [-13, 10, -3];

function TripPin({ trip, onOpen }: { trip: MapTrip; onOpen: (id: string) => void }) {
  const top = -22 - CARD_H;
  const cards = trip.covers.slice(0, 3);
  const month = trip.when.split(" ")[0];
  return (
    <g
      data-trip
      role="button"
      tabIndex={0}
      aria-label={`Open ${trip.count} photos from ${trip.place}, ${trip.when}`}
      onClick={() => onOpen(trip.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(trip.id);
        }
      }}
      className="trip-pin cursor-pointer outline-none"
      style={{ transform: `translate(${trip.x}px, ${trip.y}px)` }}
    >
      <ellipse cx="0" cy="4" rx="22" ry="6" fill="black" opacity="0.28" />
      <circle r="7" className="fill-m-pink stroke-white" strokeWidth="3" />
      <g className="trip-bob">
        <line x1="0" y1="-6" x2="0" y2="-24" className="stroke-m-fg" strokeOpacity="0.5" strokeWidth="2" strokeDasharray="3 4" />
        {cards
          .map((src, i) => ({ src, i }))
          .reverse()
          .map(({ src, i }) => {
            const front = i === 0;
            return (
              <g key={src} className="trip-card" style={{ ["--r" as string]: `${front ? TILT[2] : TILT[i - 1]}deg` }} filter="url(#card-shadow)">
                <rect x={-CARD_W / 2} y={top} width={CARD_W} height={CARD_H} rx="5" fill="#fbf8f3" />
                <image href={src} x={-CARD_W / 2 + 7} y={top + 7} width={CARD_W - 14} height={CARD_W - 14} preserveAspectRatio="xMidYMid slice" />
                {front && (
                  <text x="0" y={top + CARD_H - 10} textAnchor="middle" fontSize="13" fontWeight="800" fill="#1c1917">
                    {trip.place} · {month}
                  </text>
                )}
              </g>
            );
          })}
        <rect className="trip-ring" x={-CARD_W / 2 - 6} y={top - 6} width={CARD_W + 12} height={CARD_H + 12} rx="10" fill="none" strokeWidth="3" />
        <g style={{ transform: `translate(${CARD_W / 2 - 4}px, ${top + 4}px)` }}>
          <circle r="15" className="fill-m-violet stroke-white" strokeWidth="3" />
          <text y="5" textAnchor="middle" fontSize="13" fontWeight="800" fill="white">
            {trip.count}
          </text>
        </g>
      </g>
    </g>
  );
}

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
  trips = [],
  onTrip,
}: {
  trips?: MapTrip[];
  onTrip?: (id: string) => void;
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
  const wrapRef = useRef<HTMLDivElement>(null);
  // Pan and zoom. Mouse drag always pans; the wheel and touch drag only work
  // once the map is clicked or tapped, so the page still scrolls past it.
  const [view, setView] = useState<View>(HOME);
  const [eased, setEased] = useState(true);
  const [active, setActive] = useState(false);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ id: number; from: DOMPoint; start: View } | null>(null);
  const live = useRef({ view, active });
  useEffect(() => {
    live.current = { view, active };
  }, [view, active]);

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

  /** Screen pixels to map units (outside the pan and zoom group). */
  const toMap = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return null;
    return new DOMPoint(clientX, clientY).matrixTransform(m.inverse());
  }, []);

  const zoomBy = useCallback(
    (factor: number, at?: DOMPoint | null) => {
      const { view: v } = live.current;
      const k = clamp(v.k * factor, 0.8, 3);
      if (k === v.k) return;
      // Keep the point under the cursor (or the pin) still while zooming.
      const cx = at ? at.x - end.x : 0;
      const cy = at ? at.y - end.y : 0;
      setView(fit({ k, x: cx - ((cx - v.x) * k) / v.k, y: cy - ((cy - v.y) * k) / v.k }));
    },
    [end.x, end.y]
  );

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!live.current.active && !e.ctrlKey) return;
      e.preventDefault();
      setEased(false);
      zoomBy(Math.exp(-e.deltaY * 0.0015), toMap(e.clientX, e.clientY));
    };
    const onOutside = (e: PointerEvent) => {
      if (!el.contains(e.target as Node)) setActive(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(false);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      el.removeEventListener("wheel", onWheel);
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [toMap, zoomBy]);

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    // Photo stacks are buttons: let the click through instead of starting a drag.
    if ((e.target as Element).closest("[data-trip]")) return;
    const wasActive = active;
    setActive(true);
    if (e.pointerType !== "mouse" && !wasActive) return;
    const from = toMap(e.clientX, e.clientY);
    if (!from) return;
    drag.current = { id: e.pointerId, from, start: view };
    e.currentTarget.setPointerCapture(e.pointerId);
    setEased(false);
    setDragging(true);
  };
  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const p = toMap(e.clientX, e.clientY);
    if (!p) return;
    setView(fit({ k: d.start.k, x: d.start.x + p.x - d.from.x, y: d.start.y + p.y - d.from.y }));
  };
  const endDrag = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
  };
  const step = (factor: number) => {
    setEased(true);
    zoomBy(factor);
  };

  return (
    <div ref={wrapRef} className={className}>
      <svg
        ref={svgRef}
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid slice"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className={`absolute inset-0 size-full select-none ${dragging ? "cursor-grabbing" : "cursor-grab"} ${active ? "touch-none" : ""}`}
        role="img"
        aria-label="A city map with my route from university in 2022 to HERE Technologies in Mumbai today"
      >
        <defs>
          <clipPath id="avatar-clip">
            <circle cx={end.x} cy={end.y - 74} r="30" />
          </clipPath>
          <filter id="card-shadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="7" stdDeviation="7" floodColor="#000" floodOpacity="0.4" />
          </filter>
          <filter id="route-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>

        <g
          style={{
            transform: `translate(${view.x + end.x * (1 - view.k)}px, ${view.y + end.y * (1 - view.k)}px) scale(${view.k})`,
            transformOrigin: "0 0",
            transformBox: "view-box",
            transition: eased && !reduce ? "transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)" : "none",
          }}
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
          <path d={route} fill="none" stroke="white" strokeWidth="16" strokeLinecap="round" className="dark:stroke-[#100e0c]" />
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
                <circle cx={p.x} cy={p.y} r="11" fill="white" className="dark:fill-[#100e0c]" />
                <circle cx={p.x} cy={p.y} r="6.5" className="fill-m-route" />
                <rect x={p.x - w / 2} y={ly} width={w} height="27" rx="13.5" className="fill-m-panel stroke-m-line" strokeOpacity="0.12" />
                <text x={p.x} y={ly + 18} textAnchor="middle" fontSize="13" fontWeight="700" className="fill-m-fg">
                  {text}
                </text>
              </motion.g>
            );
          })}

          {/* Trips this year: photo stacks off the route */}
          {onTrip && trips.map((t) => <TripPin key={t.id} trip={t} onOpen={onTrip} />)}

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
        </g>
      </svg>

      {/* How to explore */}
      <div
        className={`pointer-events-none absolute z-10 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-semibold text-m-fg m-glass transition-opacity duration-300 ${compact ? "bottom-3 left-3 sm:bottom-auto sm:left-auto sm:right-3 sm:top-3" : "left-1/2 top-4 -translate-x-1/2"} ${dragging ? "opacity-0" : "opacity-100"}`}
        aria-hidden
      >
        <Hand className="size-3.5" />
        {active ? "Drag to pan · scroll to zoom" : "Click or tap to explore"}
      </div>

      {/* Map controls */}
      <div className={compact ? "absolute bottom-3 right-3 z-10 flex flex-col overflow-hidden rounded-xl m-glass" : "absolute bottom-4 right-4 z-10 flex flex-col overflow-hidden rounded-2xl m-glass md:bottom-auto md:right-6 md:top-1/2 md:-translate-y-1/2"}>
        <button type="button" aria-label="Zoom in" onClick={() => step(1.35)} className="grid size-9 place-items-center text-m-fg transition-colors hover:bg-m-line/5">
          <Plus className="size-4" />
        </button>
        <span className="mx-2 h-px bg-m-line/10" />
        <button type="button" aria-label="Zoom out" onClick={() => step(1 / 1.35)} className="grid size-9 place-items-center text-m-fg transition-colors hover:bg-m-line/5">
          <Minus className="size-4" />
        </button>
        <span className="mx-2 h-px bg-m-line/10" />
        <button type="button" aria-label="Recenter map" onClick={() => {
            setEased(true);
            setView(HOME);
          }} className="grid size-9 place-items-center text-m-route transition-colors hover:bg-m-line/5">
          <Navigation2 className="size-4 fill-current" />
        </button>
      </div>
    </div>
  );
}
