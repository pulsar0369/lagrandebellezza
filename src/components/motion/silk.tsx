"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect } from "react";
import { EASE } from "./easing";

/*
 * Generative "silk strands" artwork: three depth layers of flowing curves that
 * draw themselves in, ripple continuously, catch travelling glints of light and
 * lean towards the mouse, with drifting sparkles. It is decorative only and
 * never pretends to be a photograph. Static with prefers-reduced-motion.
 */

/** Deterministic integer hash → [0, 1): identical on server and client. */
function rand(seed: number) {
  let h = Math.imul(Math.round(seed * 1000) ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Rounds so server and client stringify numbers identically. */
const r2 = (n: number) => Math.round(n * 100) / 100;

function strandPath(i: number, count: number, phase: number) {
  const t = i / (count - 1);
  const x0 = 20 + t * 560 + (rand(i) - 0.5) * 40;
  const sway = Math.sin(phase + i * 0.55) * 70;
  const c1x = 40 + t * 420 + sway + (rand(i + 7) - 0.5) * 80;
  const c1y = 220 + Math.sin(phase * 0.7 + i) * 50;
  const c2x = 220 + t * 360 - sway * 0.8 + (rand(i + 13) - 0.5) * 90;
  const c2y = 460 + Math.cos(phase * 0.9 + i * 0.8) * 60;
  const x1 = 100 + t * 500 + sway * 0.4;
  return `M ${x0.toFixed(1)} -40 C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${x1.toFixed(1)} 860`;
}

type Strand = { a: string; b: string; width: number; opacity: number; duration: number; delay: number; glint: number };

function makeLayer(count: number, seed: number, width: [number, number], opacity: [number, number]): Strand[] {
  return Array.from({ length: count }, (_, i) => ({
    a: strandPath(i, count, seed),
    b: strandPath(i, count, seed + 1.4),
    width: r2(width[0] + rand(seed * 10 + i) * (width[1] - width[0])),
    opacity: r2(opacity[0] + rand(seed * 20 + i) * (opacity[1] - opacity[0])),
    duration: 7 + rand(seed * 30 + i) * 6,
    delay: 0.15 + i * 0.05,
    glint: rand(seed * 40 + i),
  }));
}

const LAYERS = [
  { strands: makeLayer(12, 1, [2.4, 4.2], [0.08, 0.16]), depth: 0.4, blur: true },
  { strands: makeLayer(16, 2, [0.8, 1.6], [0.2, 0.4]), depth: 0.7, blur: false },
  { strands: makeLayer(16, 3, [0.5, 1.2], [0.45, 0.8]), depth: 1, blur: false },
];

const SPARKLES = Array.from({ length: 18 }, (_, i) => ({
  cx: r2(40 + rand(i + 100) * 560),
  cy: r2(120 + rand(i + 200) * 640),
  r: r2(1 + rand(i + 300) * 1.8),
  duration: 5 + rand(i + 400) * 6,
  delay: rand(i + 500) * 6,
}));

function Layer({ layer, sx, sy, reduce }: { layer: (typeof LAYERS)[number]; sx: MotionValue<number>; sy: MotionValue<number>; reduce: boolean | null }) {
  const x = useTransform(sx, [-1, 1], [-30 * layer.depth, 30 * layer.depth]);
  const y = useTransform(sy, [-1, 1], [-18 * layer.depth, 18 * layer.depth]);
  return (
    <motion.g style={reduce ? undefined : { x, y }} filter={layer.blur ? "url(#silk-blur)" : undefined}>
      {layer.strands.map((s, i) => (
        <g key={i}>
          <motion.path
            d={s.a}
            fill="none"
            stroke="url(#silk-grad)"
            strokeWidth={s.width}
            strokeLinecap="round"
            initial={reduce ? false : { pathLength: 0, opacity: 0 }}
            animate={
              reduce
                ? { opacity: s.opacity }
                : { pathLength: 1, opacity: s.opacity, d: [s.a, s.b, s.a] }
            }
            transition={{
              pathLength: { duration: 2.6, delay: s.delay, ease: EASE },
              opacity: { duration: 1.6, delay: s.delay },
              d: { duration: s.duration, repeat: Infinity, ease: "easeInOut", delay: s.delay },
            }}
          />
          {/* Travelling glint of light on roughly every third front strand */}
          {!reduce && !layer.blur && s.glint > 0.62 ? (
            <motion.path
              d={s.a}
              fill="none"
              stroke="url(#silk-glint)"
              strokeWidth={r2(s.width + 0.8)}
              strokeLinecap="round"
              strokeDasharray="70 1400"
              initial={{ strokeDashoffset: 1470, opacity: 0 }}
              animate={{ strokeDashoffset: [1470, 0], opacity: [0, 1, 1, 0], d: [s.a, s.b, s.a] }}
              transition={{
                strokeDashoffset: { duration: 4 + s.glint * 3, repeat: Infinity, ease: "easeInOut", delay: 2 + s.glint * 4, repeatDelay: 1.5 },
                opacity: { duration: 4 + s.glint * 3, repeat: Infinity, times: [0, 0.15, 0.8, 1], delay: 2 + s.glint * 4, repeatDelay: 1.5 },
                d: { duration: s.duration, repeat: Infinity, ease: "easeInOut", delay: s.delay },
              }}
            />
          ) : null}
        </g>
      ))}
    </motion.g>
  );
}

export function Silk({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 35, damping: 18 });
  const sy = useSpring(my, { stiffness: 35, damping: 18 });
  const glowX = useTransform(sx, [-1, 1], [200, 440]);
  const glowY = useTransform(sy, [-1, 1], [260, 520]);

  useEffect(() => {
    if (reduce) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx.set((e.clientX / window.innerWidth) * 2 - 1);
      my.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [reduce, mx, my]);

  return (
    <svg aria-hidden="true" viewBox="0 0 640 800" preserveAspectRatio="xMidYMid slice" className={className}>
      <defs>
        <linearGradient id="silk-grad" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#f3e6cf" />
          <stop offset="45%" stopColor="#c9b393" />
          <stop offset="100%" stopColor="#8a6a52" />
        </linearGradient>
        <linearGradient id="silk-glint" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff7e8" />
          <stop offset="100%" stopColor="#f0d9a8" />
        </linearGradient>
        <radialGradient id="silk-glow">
          <stop offset="0%" stopColor="#c9b393" stopOpacity="0.35" />
          <stop offset="60%" stopColor="#a68a68" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#a68a68" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="silk-spark">
          <stop offset="0%" stopColor="#fff7e8" stopOpacity="1" />
          <stop offset="100%" stopColor="#f0d9a8" stopOpacity="0" />
        </radialGradient>
        <filter id="silk-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      {/* Breathing glow that follows the mouse */}
      <motion.circle
        r={260}
        fill="url(#silk-glow)"
        style={reduce ? { cx: 320, cy: 400 } : { cx: glowX, cy: glowY }}
        animate={reduce ? undefined : { scale: [1, 1.12, 1], opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />

      {LAYERS.map((layer, i) => (
        <Layer key={i} layer={layer} sx={sx} sy={sy} reduce={reduce} />
      ))}

      {/* Floating sparkles */}
      {reduce
        ? null
        : SPARKLES.map((s, i) => (
            <motion.circle
              key={i}
              cx={s.cx}
              cy={s.cy}
              r={r2(s.r * 2.4)}
              fill="url(#silk-spark)"
              initial={{ opacity: 0, y: 0 }}
              animate={{ opacity: [0, 0.9, 0], y: [0, -60], scale: [0.6, 1.2, 0.6] }}
              transition={{ duration: s.duration, delay: s.delay, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
    </svg>
  );
}
