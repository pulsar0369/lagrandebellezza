"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";

/*
 * Generative "long hair" artwork: fine strands grouped into locks that fall
 * from a crown, fan over the shoulders and end in soft waves, with dark roots,
 * a band of shine and lighter balayage ends.
 *
 * Performance: the strands are drawn once into six stacked SVG layers and only
 * those layers move, with CSS transform animations the GPU compositor runs
 * without repainting. Rendered on the client only (keeps the HTML small),
 * only when its media query matches, and paused while off screen.
 * Static with prefers-reduced-motion.
 */

/** Deterministic integer hash → [0, 1): identical on server and client. */
function rand(seed: number) {
  let h = Math.imul(Math.round(seed * 1000) ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Rounds so server and client stringify numbers identically. */
const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;

const CROWN_X = 320;
const CROWN_Y = -30;

/**
 * One strand: leaves the crown, curves over the head, falls past the
 * shoulders and finishes in a soft S-wave. `t` in [-1, 1] is the position
 * across the head (left to right), `j` a per-strand jitter.
 */
function hairPath(t: number, j: number, wave: number) {
  const rootX = CROWN_X + t * 70 + j * 4;
  const rootY = CROWN_Y + Math.abs(t) * 40;
  // Over the skull: the strand bulges outwards
  const headX = CROWN_X + t * 205 + j * 10;
  const headY = 190;
  // Shoulders: widest point
  const shoulderX = CROWN_X + t * 280 + j * 14;
  const shoulderY = 420;
  // Lengths: wavy towards the ends
  const midX = CROWN_X + t * 265 + j * 14 + wave * 9;
  const midY = 610;
  const endX = CROWN_X + t * 255 + j * 16 - wave * 12;
  const endY = 790 + Math.abs(j) * 40 - Math.abs(t) * 50;
  return (
    `M ${r1(rootX)} ${r1(rootY)} ` +
    `C ${r1(rootX + t * 60)} ${r1(rootY + 70)}, ${r1(headX)} ${r1(headY - 70)}, ${r1(headX)} ${r1(headY)} ` +
    `S ${r1(shoulderX)} ${r1(shoulderY - 90)}, ${r1(shoulderX)} ${r1(shoulderY)} ` +
    `S ${r1(midX - wave * 14)} ${r1(midY - 80)}, ${r1(midX)} ${r1(midY)} ` +
    `S ${r1(endX + wave * 12)} ${r1(endY - 90)}, ${r1(endX)} ${r1(endY)}`
  );
}

type Strand = { d: string; width: number; opacity: number };

function makeStrands(count: number, perLock: number, seed: number, width: [number, number], opacity: [number, number]): Strand[] {
  const out: Strand[] = [];
  for (let l = 0; l < count; l++) {
    const t = -1 + (2 * (l + 0.5)) / count + (rand(seed * 7 + l) - 0.5) * 0.06;
    const wave = (rand(seed * 11 + l) - 0.5) * 2;
    for (let s = 0; s < perLock; s++) {
      const k = seed * 1000 + l * 50 + s;
      const j = (rand(k) - 0.5) * 2;
      out.push({
        d: hairPath(t + j * (0.9 / count), j, wave + (rand(k + 3) - 0.5) * 0.6),
        width: r2(width[0] + rand(k + 5) * (width[1] - width[0])),
        opacity: r2(opacity[0] + rand(k + 9) * (opacity[1] - opacity[0])),
      });
    }
  }
  return out;
}

/** Merges strands into a few <path>s (one per width/opacity bucket) to keep the DOM tiny. */
function bucket(strands: Strand[], buckets: number) {
  const groups = Array.from({ length: buckets }, () => ({ d: [] as string[], width: 0, opacity: 0 }));
  strands.forEach((s, i) => {
    const g = groups[i % buckets];
    g.d.push(s.d);
    g.width += s.width;
    g.opacity += s.opacity;
  });
  return groups.map((g) => ({ d: g.d.join(" "), width: r2(g.width / g.d.length), opacity: r2(g.opacity / g.d.length) }));
}

type HairLayer = { paths: { d: string; width: number; opacity: number; stroke: string }[]; duration: number; delay: number };

function buildLayers(): HairLayer[] {
  const deep = makeStrands(14, 4, 1, [3.5, 6], [0.08, 0.16]);
  const body = makeStrands(22, 5, 2, [0.9, 1.8], [0.3, 0.55]);
  const shine = makeStrands(26, 4, 3, [0.4, 0.9], [0.45, 0.85]);
  const half = (list: Strand[], h: number, per: number) => list.filter((_, k) => Math.floor(k / per) % 2 === h);
  const tag = (stroke: string, list: Strand[], n: number) => bucket(list, n).map((p) => ({ ...p, stroke }));
  // Only three moving layers (each one GPU texture). Alternate locks go into
  // different layers that sway out of phase, so strands cross like real hair.
  return [
    { paths: [...tag("url(#hair-deep)", deep, 2), ...tag("url(#hair-body)", half(body, 0, 5), 2)], duration: 8, delay: 0 },
    { paths: [...tag("url(#hair-body)", half(body, 1, 5), 2), ...tag("url(#hair-shine)", half(shine, 0, 4), 2)], duration: 10.5, delay: -4 },
    { paths: tag("url(#hair-shine)", half(shine, 1, 4), 2), duration: 12.5, delay: -7.5 },
  ];
}

let cached: HairLayer[] | null = null;

export function Silk({ className, media }: { className?: string; media?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [layers, setLayers] = useState<HairLayer[] | null>(null);
  const [visible, setVisible] = useState(true);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 30, damping: 20 });
  const sy = useSpring(my, { stiffness: 30, damping: 20 });
  const x = useTransform(sx, [-1, 1], [-10, 10]);
  const y = useTransform(sy, [-1, 1], [-5, 5]);

  // Client only, and only where this instance is meant to show.
  useEffect(() => {
    const mq = media ? window.matchMedia(media) : null;
    const update = () => setLayers(!mq || mq.matches ? (cached ??= buildLayers()) : null);
    update();
    mq?.addEventListener("change", update);
    return () => mq?.removeEventListener("change", update);
  }, [media]);

  // Pause the animation while the hero is off screen.
  useEffect(() => {
    const el = ref.current;
    if (!el || !layers) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [layers]);

  useEffect(() => {
    if (reduce || !layers || !visible) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx.set((e.clientX / window.innerWidth) * 2 - 1);
      my.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [reduce, layers, visible, mx, my]);

  return (
    <div ref={ref} aria-hidden="true" className={className} data-paused={visible ? undefined : "true"}>
      {layers ? (
        <motion.div className="hair-in absolute inset-0" style={reduce ? undefined : { x, y }}>
          <svg className="absolute h-0 w-0">
            <defs>
              {/* Dark roots → shine band → warm lengths → lighter balayage ends that fade out */}
              <linearGradient id="hair-body" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="820">
                <stop offset="0%" stopColor="#3a281e" />
                <stop offset="16%" stopColor="#6b4a36" />
                <stop offset="26%" stopColor="#c9a57c" />
                <stop offset="34%" stopColor="#7d5a42" />
                <stop offset="65%" stopColor="#9c7452" />
                <stop offset="88%" stopColor="#d9bb90" />
                <stop offset="100%" stopColor="#d9bb90" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="hair-shine" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="820">
                <stop offset="0%" stopColor="#5a4030" />
                <stop offset="18%" stopColor="#a5805f" />
                <stop offset="27%" stopColor="#f1dcb8" />
                <stop offset="36%" stopColor="#a5805f" />
                <stop offset="70%" stopColor="#c09a72" />
                <stop offset="88%" stopColor="#eed6ae" />
                <stop offset="100%" stopColor="#eed6ae" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="hair-deep" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="820">
                <stop offset="0%" stopColor="#2a1d16" />
                <stop offset="60%" stopColor="#5a4030" />
                <stop offset="100%" stopColor="#8a6a52" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
          {layers.map((layer, i) => (
            <svg
              key={i}
              viewBox="0 0 640 800"
              preserveAspectRatio="xMidYMid slice"
              className="hair-sway absolute inset-0 h-full w-full"
              style={{ animationName: `hair-sway-${i}`, animationDuration: `${layer.duration}s`, animationDelay: `${layer.delay}s` }}
            >
              {layer.paths.map((p, k) => (
                <path key={k} d={p.d} fill="none" stroke={p.stroke} strokeWidth={p.width} strokeOpacity={p.opacity} strokeLinecap="round" />
              ))}
            </svg>
          ))}
        </motion.div>
      ) : null}
    </div>
  );
}
