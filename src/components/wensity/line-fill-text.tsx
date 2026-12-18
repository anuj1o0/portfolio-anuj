"use client";

/**
 * LineFillText
 * ────────────
 * Type filled with flowing linework. Every letter is cut from one field of
 * fine concentric lines, so the strokes sweep diagonally through the word and
 * bend as they cross it. The field flows outward continuously, its focal point
 * drifts to keep the curvature changing, and the pointer can pull the centre
 * of the field so the lines wrap round the cursor.
 *
 * Rendering
 *   A `repeating-radial-gradient` clipped to the glyphs with
 *   `background-clip: text`. The text stays real text: it lays itself out, it
 *   is selectable, and screen readers read it. Motion is three registered
 *   custom properties animated by CSS (flow phase, focal drift) plus one
 *   pointer position written on move and eased by a CSS transition. No
 *   canvas, no measuring, no per-frame JavaScript.
 */

import * as React from "react";
import { cn } from "@/lib/utils";

/* ─── Public types ───────────────────────────────────────────────────── */

export interface LineFillTextProps
  extends Omit<React.ComponentPropsWithoutRef<"span">, "children"> {
  /** The text to fill. `\n` forces a line break. */
  text: string;
  /** Lines per em of type, clamped to 5–30. Default 16. */
  density?: number;
  /** Line thickness as a share of the gap between lines, 0.1–0.8. Default 0.38. */
  weight?: number;
  /** Lines flowing past a point per second. 0 stops the flow. Default 1. */
  speed?: number;
  /** Seconds for one slow drift of the focal point. 0 stops the drift. Default 16. */
  driftSeconds?: number;
  /**
   * Focal point of the line field, relative to the text box. Points outside
   * the box give gentle diagonal sweeps; points inside give tight rings.
   * Default `{ x: -15, y: 130 }` (percent), below and left of the text.
   */
  origin?: { x: number; y: number };
  /** Let the pointer pull the focal point while it is over the text. Default true. */
  interactive?: boolean;
}

/* ─── Component ──────────────────────────────────────────────────────── */

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function LineFillText({
  text,
  density = 16,
  weight = 0.38,
  speed = 1,
  driftSeconds = 16,
  origin = { x: -15, y: 130 },
  interactive = true,
  className,
  style,
  onPointerMove,
  onPointerLeave,
  ...spanProps
}: LineFillTextProps) {
  const ref = React.useRef<HTMLSpanElement>(null);

  const setFocus = (x: number, y: number) => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--wlf-fx", `${x}%`);
    el.style.setProperty("--wlf-fy", `${y}%`);
  };

  const flowSeconds = speed > 0 ? 1 / speed : 0;

  const vars = {
    "--wlf-pitch": `${1 / clamp(density, 5, 30)}em`,
    "--wlf-weight": clamp(weight, 0.1, 0.8),
    "--wlf-fx": `${origin.x}%`,
    "--wlf-fy": `${origin.y}%`,
    "--wlf-flow": flowSeconds ? `${flowSeconds}s` : "0s",
    "--wlf-drift": driftSeconds > 0 ? `${driftSeconds}s` : "0s",
  } as React.CSSProperties;

  return (
    <>
      <style>{STYLES}</style>
      <span
        ref={ref}
        className={cn("wlf", className)}
        data-flow={flowSeconds ? "" : undefined}
        data-drift={driftSeconds > 0 ? "" : undefined}
        style={{ ...vars, ...style }}
        onPointerMove={(e) => {
          if (interactive && e.pointerType !== "touch") {
            const r = e.currentTarget.getBoundingClientRect();
            setFocus(
              ((e.clientX - r.left) / r.width) * 100,
              ((e.clientY - r.top) / r.height) * 100
            );
          }
          onPointerMove?.(e);
        }}
        onPointerLeave={(e) => {
          if (interactive) setFocus(origin.x, origin.y);
          onPointerLeave?.(e);
        }}
        {...spanProps}
      >
        {text}
      </span>
    </>
  );
}

/* ─── Styles ─────────────────────────────────────────────────────────── */

const STYLES = `
@property --wlf-phase {
  syntax: "<number>";
  inherits: false;
  initial-value: 0;
}
@property --wlf-dx {
  syntax: "<percentage>";
  inherits: false;
  initial-value: 0%;
}
@property --wlf-dy {
  syntax: "<percentage>";
  inherits: false;
  initial-value: 0%;
}
@property --wlf-fx {
  syntax: "<percentage>";
  inherits: false;
  initial-value: -15%;
}
@property --wlf-fy {
  syntax: "<percentage>";
  inherits: false;
  initial-value: 130%;
}

.wlf {
  --wlf-o: calc(var(--wlf-phase) * var(--wlf-pitch));
  --wlf-w: calc(var(--wlf-pitch) * var(--wlf-weight));
  /* Half a pixel of feather keeps curved lines smooth instead of stair-stepped. */
  --wlf-aa: 0.6px;

  display: inline-block;
  white-space: pre-line;
  background-image: repeating-radial-gradient(
    circle at calc(var(--wlf-fx) + var(--wlf-dx)) calc(var(--wlf-fy) + var(--wlf-dy)),
    transparent calc(var(--wlf-o) - var(--wlf-aa)),
    currentColor var(--wlf-o),
    currentColor calc(var(--wlf-o) + var(--wlf-w)),
    transparent calc(var(--wlf-o) + var(--wlf-w) + var(--wlf-aa)),
    transparent calc(var(--wlf-o) + var(--wlf-pitch) - var(--wlf-aa))
  );
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  /* The pointer moves the focal point; the transition makes the lines re-wrap smoothly. */
  transition: --wlf-fx 900ms cubic-bezier(0.22, 1, 0.36, 1), --wlf-fy 900ms cubic-bezier(0.22, 1, 0.36, 1);
}

.wlf[data-flow] {
  animation: wlf-flow var(--wlf-flow) linear infinite;
}
.wlf[data-drift] {
  animation: wlf-drift var(--wlf-drift) ease-in-out infinite alternate;
}
.wlf[data-flow][data-drift] {
  animation:
    wlf-flow var(--wlf-flow) linear infinite,
    wlf-drift var(--wlf-drift) ease-in-out infinite alternate;
}

/* Rings travel outward by exactly one line per cycle, so the loop is seamless. */
@keyframes wlf-flow {
  from { --wlf-phase: 0; }
  to { --wlf-phase: 1; }
}

/* A slow figure-of-eight wander keeps the curvature alive. */
@keyframes wlf-drift {
  0% { --wlf-dx: 0%; --wlf-dy: 0%; }
  25% { --wlf-dx: 14%; --wlf-dy: -18%; }
  50% { --wlf-dx: 26%; --wlf-dy: 6%; }
  75% { --wlf-dx: 10%; --wlf-dy: 22%; }
  100% { --wlf-dx: -8%; --wlf-dy: 4%; }
}

.wlf::selection {
  -webkit-text-fill-color: currentColor;
}

@media (prefers-reduced-motion: reduce) {
  .wlf { animation: none !important; transition: none; }
}

@media (forced-colors: active) {
  .wlf {
    background: none;
    -webkit-text-fill-color: CanvasText;
  }
}
`;
