"use client";

import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { IconPlus } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

export interface GooeyMenuItem {
  /** Stable id for the item. */
  id: string;
  /** Tabler-icon-shaped React element. */
  icon: React.ReactNode;
  /** Tooltip / aria-label. */
  label: string;
  /** Optional click handler. */
  onSelect?: () => void;
}

export interface GooeyNavigationMenuProps {
  /** Child items that pop out of the FAB. 3–6 looks best. */
  items: GooeyMenuItem[];
  /** Distance (px) the children travel from the trigger center. */
  radius?: number;
  /** Arc, in degrees, the children fan across. 90 = quarter, 180 = half. */
  arc?: number;
  /** Direction the arc opens toward. */
  direction?: "up" | "down" | "left" | "right";
  /** Diameter of the trigger button (px). */
  size?: number;
  /** Diameter of each child button (px). */
  childSize?: number;
  /** Render with the menu already fanned open. Uncontrolled. */
  defaultOpen?: boolean;
  /**
   * Classes for the blobs — the trigger and every petal. Defaults to the
   * theme's foreground, so the menu is white on dark and near-black on light.
   * Pass any background utility to recolor it, e.g. `bg-chili-500`.
   */
  blobClassName?: string;
  /**
   * Classes for the glyphs riding on top of the blobs. Defaults to the
   * theme's background, i.e. whatever `blobClassName` is not.
   */
  iconClassName?: string;
  /** Classes for the wrapper that reserves the menu's square stage. */
  className?: string;
}

/** Theme-inverted default: white blobs on dark, near-black on light. */
const DEFAULT_BLOB_CLASS = "bg-[var(--foreground)]";
const DEFAULT_ICON_CLASS = "text-[var(--background)]";

/**
 * GooeyNavigationMenu
 *
 * A floating action button whose children stretch out of it like liquid
 * metal — the classic "metaball" effect, achieved with a tightly-scoped
 * SVG `<filter>` (Gaussian blur + alpha-channel contrast crush).
 *
 * Performance notes (per the playbook):
 *   • The SVG filter is applied to a *small* wrapper div around the menu —
 *     never `<body>`, never the full viewport.
 *   • The filter itself is never animated; only the children's `x`/`y`
 *     coordinates animate. The blur passively bridges them in real time.
 *   • Springs are deliberately high-tension (300 / 15) so the children
 *     visibly *struggle* against the goo before snapping into place.
 *
 * GPU contract: animates only `transform` + `opacity`.
 */
export function GooeyNavigationMenu({
  items,
  radius = 96,
  arc = 180,
  direction = "up",
  size = 60,
  childSize = 44,
  defaultOpen = false,
  blobClassName = DEFAULT_BLOB_CLASS,
  iconClassName = DEFAULT_ICON_CLASS,
  className,
}: GooeyNavigationMenuProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const reduce = useReducedMotion();

  // A menu that renders open should already *be* open, not pop out on mount:
  // petals mounted in the first render skip the enter spring and start in
  // place. Anything mounted later came from a real toggle, so it animates.
  const firstRender = React.useRef(true);
  React.useEffect(() => {
    firstRender.current = false;
  }, []);
  const enterFrom = firstRender.current
    ? (false as const)
    : { x: 0, y: 0, opacity: 0, scale: 0.4 };

  // Compute per-item polar offset (x, y) along an arc centered on the trigger.
  const offsets = React.useMemo(() => {
    const n = items.length;
    if (n === 0) return [];
    const baseAngle =
      direction === "up"
        ? -90
        : direction === "down"
          ? 90
          : direction === "left"
            ? 180
            : 0;
    const half = arc / 2;
    return items.map((_, i) => {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const deg = baseAngle - half + t * arc;
      const rad = (deg * Math.PI) / 180;
      return {
        x: Math.cos(rad) * radius,
        y: Math.sin(rad) * radius,
      };
    });
  }, [items, arc, direction, radius]);

  // Reserve a square area large enough to contain trigger + arc + child radius.
  const pad = childSize / 2 + 8;
  const stageSize = (radius + pad) * 2;

  // SVG filter id is suffixed per-instance so multiple dock copies coexist.
  const filterId = React.useId().replace(/[:]/g, "");

  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center",
        className
      )}
      style={{
        width: stageSize,
        height: stageSize,
      }}
    >
      {/* SVG filter is INLINE and SCOPED to the wrapper. Never global. */}
      <svg
        aria-hidden
        width={0}
        height={0}
        className="absolute inset-0 pointer-events-none"
        focusable={false}
      >
        <defs>
          <filter id={`goo-${filterId}`}>
            <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="blur" />
            <feColorMatrix
              in="blur"
              type="matrix"
              // Crush the alpha channel: blurred halos become hard edges,
              // intersecting halos form the curved liquid bridges.
              values="
                1 0 0 0 0
                0 1 0 0 0
                0 0 1 0 0
                0 0 0 22 -11"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* The goo "fluid" layer — ONLY solid circle blobs go inside the      */}
      {/* SVG filter so the metaball bridges form cleanly. Icons + the +     */}
      {/* glyph render in a separate, non-filtered overlay layer above so    */}
      {/* they stay crisp instead of being blurred away into dots.           */}
      <div
        className="absolute inset-0 grid place-items-center"
        style={{ filter: `url(#goo-${filterId})` }}
        aria-hidden
      >
        {/* Child blobs */}
        <AnimatePresence>
          {open &&
            items.map((it, i) => {
              const o = offsets[i];
              return (
                <motion.span
                  key={`blob-${it.id}`}
                  initial={enterFrom}
                  animate={{
                    x: o.x,
                    y: o.y,
                    opacity: 1,
                    scale: 1,
                    transition: reduce
                      ? { duration: 0 }
                      : {
                          type: "spring",
                          stiffness: 300,
                          damping: 15,
                          delay: 0.02 * i,
                        },
                  }}
                  exit={{
                    x: 0,
                    y: 0,
                    opacity: 0,
                    scale: 0.4,
                    transition: { duration: 0.18, ease: [0.7, 0, 0.84, 0] },
                  }}
                  className={cn("absolute block rounded-full", blobClassName)}
                  style={{
                    width: childSize,
                    height: childSize,
                    willChange: "transform, opacity",
                  }}
                />
              );
            })}
        </AnimatePresence>

        {/* Trigger blob (always present, lives in the goo so it bridges). */}
        <span
          className={cn("relative z-10 block rounded-full", blobClassName)}
          style={{ width: size, height: size }}
        />
      </div>

      {/* ── Overlay: interactive buttons + crisp icons (NOT filtered) ── */}
      <div className="absolute inset-0 grid place-items-center">
        <AnimatePresence>
          {open &&
            items.map((it, i) => {
              const o = offsets[i];
              const len = Math.hypot(o.x, o.y) || 1;
              // Label sits one childSize OUTWARD from the button along the
              // same radial vector — guaranteed outside the trigger.
              const labelOffset = childSize / 2 + 14;
              const labelDx = (o.x / len) * labelOffset;
              const labelDy = (o.y / len) * labelOffset;
              return (
                <ChildButton
                  key={`btn-${it.id}`}
                  item={it}
                  index={i}
                  offset={o}
                  childSize={childSize}
                  labelDx={labelDx}
                  labelDy={labelDy}
                  iconClassName={iconClassName}
                  enterFrom={enterFrom}
                  reduce={reduce ?? false}
                  onSelect={() => {
                    it.onSelect?.();
                    setOpen(false);
                  }}
                />
              );
            })}
        </AnimatePresence>

        {/* Trigger button — handles input, renders the + icon crisply. */}
        <motion.button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          className={cn(
            "relative z-10 inline-flex items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]",
            iconClassName
          )}
          style={{
            width: size,
            height: size,
            willChange: "transform",
          }}
          whileTap={{ scale: 0.92 }}
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 18 }}
        >
          <IconPlus size={Math.round(size * 0.42)} stroke={2.4} />
        </motion.button>
      </div>
    </div>
  );
}

/* ── Single petal button + its hover tooltip ───────────────────────── */

interface ChildButtonProps {
  item: GooeyMenuItem;
  index: number;
  offset: { x: number; y: number };
  childSize: number;
  labelDx: number;
  labelDy: number;
  iconClassName: string;
  /** `false` mounts the petal in place — see the note in the parent. */
  enterFrom: false | { x: number; y: number; opacity: number; scale: number };
  reduce: boolean;
  onSelect: () => void;
}

function ChildButton({
  item,
  index,
  offset,
  childSize,
  labelDx,
  labelDy,
  iconClassName,
  enterFrom,
  reduce,
  onSelect,
}: ChildButtonProps) {
  const [hovered, setHovered] = React.useState(false);

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      initial={enterFrom}
      animate={{
        x: offset.x,
        y: offset.y,
        opacity: 1,
        scale: 1,
        transition: reduce
          ? { duration: 0 }
          : {
              type: "spring",
              stiffness: 300,
              damping: 15,
              delay: 0.02 * index,
            },
      }}
      exit={{
        x: 0,
        y: 0,
        opacity: 0,
        scale: 0.4,
        transition: { duration: 0.16, ease: [0.7, 0, 0.84, 0] },
      }}
      aria-label={item.label}
      className={cn(
        "absolute inline-flex items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]",
        iconClassName
      )}
      style={{
        width: childSize,
        height: childSize,
        willChange: "transform, opacity",
      }}
    >
      <span className="grid h-full w-full place-items-center [&>svg]:h-[58%] [&>svg]:w-[58%]">
        {item.icon}
      </span>

      {/* Per-button hover tooltip — sits OUTSIDE the petal, away from
       *  the trigger, along the same radial vector. Fades in only when
       *  this specific button is hovered/focused. */}
      <motion.span
        aria-hidden
        initial={false}
        animate={{
          opacity: hovered ? 1 : 0,
          scale: hovered ? 1 : 0.92,
          x: labelDx,
          y: labelDy,
        }}
        transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[11px] font-medium tracking-tight text-[var(--foreground)] shadow-[0_6px_14px_-6px_rgba(0,0,0,0.35)]"
        style={{ willChange: "transform, opacity" }}
      >
        {item.label}
      </motion.span>
    </motion.button>
  );
}
