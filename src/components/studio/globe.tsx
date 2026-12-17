"use client";

import { useEffect, useRef } from "react";

/* Coarse continent outlines as [lon, lat] rings. Only used to decide which
   dots to draw, so they are deliberately rough. */
const LAND: [number, number][][] = [
  [[-168,66],[-140,70],[-95,72],[-80,63],[-60,55],[-55,47],[-70,43],[-76,35],[-81,25],[-97,26],[-97,19],[-87,15],[-83,9],[-79,8],[-92,15],[-105,20],[-117,32],[-124,40],[-124,48],[-135,58],[-150,60],[-165,62]],
  [[-55,60],[-42,60],[-20,70],[-20,82],[-60,82],[-72,77]],
  [[-79,8],[-60,10],[-50,0],[-35,-7],[-40,-22],[-48,-28],[-58,-38],[-65,-55],[-72,-50],[-74,-40],[-71,-18],[-81,-5]],
  [[-10,36],[-9,43],[-2,44],[-5,48],[2,51],[8,54],[10,58],[5,62],[15,69],[28,71],[40,67],[45,55],[40,45],[28,41],[22,36],[12,38],[8,44],[3,42]],
  [[-5,50],[2,51],[-1,55],[-3,58.5],[-6,57],[-5,54]],
  [[-17,15],[-16,22],[-10,30],[-6,36],[10,37],[20,32],[32,31],[35,28],[43,12],[51,11],[40,-3],[40,-15],[33,-26],[20,-35],[17,-29],[12,-17],[13,-5],[9,4],[-8,4],[-15,10]],
  [[35,28],[43,12],[51,11],[59,22],[56,26],[48,30],[36,33]],
  [[28,41],[40,45],[45,55],[40,67],[60,70],[80,73],[110,77],[140,72],[170,70],[180,66],[160,60],[142,52],[135,43],[127,35],[122,30],[120,22],[108,21],[105,10],[100,13],[98,16],[92,22],[88,22],[80,10],[77,8],[72,20],[66,25],[57,25],[50,30],[48,30],[36,36],[35,33]],
  [[95,5],[105,-6],[120,-9],[140,-8],[150,-5],[130,0],[118,5],[100,6]],
  [[114,-22],[122,-18],[130,-12],[137,-12],[142,-11],[146,-19],[153,-27],[150,-37],[140,-38],[131,-31],[115,-34]],
  [[130,31],[141,36],[142,44],[140,42],[132,34]],
];

function inRing(lon: number, lat: number, ring: [number, number][]) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

type V3 = [number, number, number];
const toVec = (lon: number, lat: number): V3 => {
  const la = (lat * Math.PI) / 180;
  const lo = (lon * Math.PI) / 180;
  return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
};

function slerp(a: V3, b: V3, t: number): V3 {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const om = Math.acos(dot);
  if (om < 1e-4) return a;
  const s = Math.sin(om);
  const k1 = Math.sin((1 - t) * om) / s;
  const k2 = Math.sin(t * om) / s;
  return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
}

export type Hub = { name: string; lon: number; lat: number };

export function Globe({ hubs, origin, className }: { hubs: Hub[]; origin: Hub; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const dots: V3[] = [];
    for (let lat = -58; lat <= 80; lat += 2) {
      const step = 2 / Math.max(0.25, Math.cos((lat * Math.PI) / 180));
      for (let lon = -180; lon < 180; lon += step) {
        if (LAND.some((r) => inRing(lon, lat, r))) dots.push(toVec(lon, lat));
      }
    }
    const o = toVec(origin.lon, origin.lat);
    const targets = hubs.map((h) => ({ ...h, v: toVec(h.lon, h.lat) }));

    let w = 0;
    let h = 0;
    let dpr = 1;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const base = (-origin.lon * Math.PI) / 180 - 0.35;
    let rotY = base;
    let phase = 0;
    let dragOffset = 0;
    const tilt = -0.32;
    let dragging = false;
    let lastX = 0;
    let visible = true;
    let fg = "245,245,246";
    let lastColor = 0;

    const project = (v: V3, lift = 1) => {
      const cy = Math.cos(rotY);
      const sy = Math.sin(rotY);
      const x1 = v[0] * cy + v[2] * sy;
      const z1 = -v[0] * sy + v[2] * cy;
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      const y2 = v[1] * ct - z1 * st;
      const z2 = v[1] * st + z1 * ct;
      const R = Math.min(w, h) * 0.42 * lift;
      return { x: w / 2 + x1 * R, y: h / 2 - y2 * R, z: z2 };
    };

    let raf = 0;
    let t0 = performance.now();
    const draw = (now: number) => {
      const dt = Math.min(64, now - t0);
      t0 = now;
      if (now - lastColor > 800) {
        lastColor = now;
        fg = getComputedStyle(document.documentElement).getPropertyValue("--s-fg").trim().split(/\s+/).join(",") || fg;
      }
      if (!dragging) {
        if (!reduce) phase += dt / 4200;
        dragOffset *= Math.pow(0.985, dt / 16);
      }
      rotY = base + Math.sin(phase) * 0.6 + dragOffset;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.42;

      // Atmosphere
      const g = ctx.createRadialGradient(w / 2, h / 2, R * 0.75, w / 2, h / 2, R * 1.25);
      g.addColorStop(0, "rgba(205,28,24,0)");
      g.addColorStop(0.55, "rgba(205,28,24,0.10)");
      g.addColorStop(1, "rgba(205,28,24,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, R * 1.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(${fg},0.08)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, R, 0, Math.PI * 2);
      ctx.stroke();

      for (const d of dots) {
        const p = project(d);
        if (p.z < -0.05) continue;
        const a = 0.18 + Math.max(0, p.z) * 0.72;
        ctx.fillStyle = `rgba(${fg},${a.toFixed(3)})`;
        const s = 1 + Math.max(0, p.z) * 1.1;
        ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      }

      // Arcs and packets
      targets.forEach((tgt, i) => {
        ctx.beginPath();
        let started = false;
        for (let k = 0; k <= 48; k++) {
          const t = k / 48;
          const p = project(slerp(o, tgt.v, t), 1 + Math.sin(Math.PI * t) * 0.22);
          if (p.z < -0.1) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = "rgba(230,60,40,0.55)";
        ctx.lineWidth = 1.2;
        ctx.stroke();

        const tt = ((now / 2200 + i * 0.33) % 1 + 1) % 1;
        const pk = project(slerp(o, tgt.v, tt), 1 + Math.sin(Math.PI * tt) * 0.22);
        if (pk.z > -0.1) {
          ctx.fillStyle = "rgba(255,120,95,0.95)";
          ctx.beginPath();
          ctx.arc(pk.x, pk.y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        const hp = project(tgt.v);
        if (hp.z > 0) {
          ctx.fillStyle = `rgba(${fg},0.9)`;
          ctx.beginPath();
          ctx.arc(hp.x, hp.y, 2.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = "500 10px ui-monospace, monospace";
          ctx.fillStyle = `rgba(${fg},${(0.35 + hp.z * 0.5).toFixed(2)})`;
          ctx.fillText(tgt.name, hp.x + 6, hp.y - 6);
        }
      });

      const op = project(o);
      if (op.z > 0) {
        const pulse = (now / 1400) % 1;
        ctx.strokeStyle = `rgba(230,60,40,${(1 - pulse).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(op.x, op.y, 3 + pulse * 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#e63c28";
        ctx.beginPath();
        ctx.arc(op.x, op.y, 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = "600 10px ui-monospace, monospace";
        ctx.fillStyle = `rgba(${fg},0.95)`;
        ctx.fillText(origin.name, op.x + 7, op.y + 14);
      }

      if (visible) raf = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        cancelAnimationFrame(raf);
        t0 = performance.now();
        raf = requestAnimationFrame(draw);
      }
    });
    io.observe(canvas);

    const down = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      dragOffset += dx * 0.006;
      if (reduce) raf = requestAnimationFrame(draw);
    };
    const up = () => {
      dragging = false;
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
    };
  }, [hubs, origin]);

  return (
    <canvas
      ref={ref}
      className={className}
      style={{ touchAction: "pan-y", cursor: "grab" }}
      aria-label={`Globe showing connections from ${origin.name} to ${hubs.map((x) => x.name).join(", ")}`}
      role="img"
    />
  );
}
