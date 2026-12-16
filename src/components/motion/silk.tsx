"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect } from "react";
import { EASE } from "./easing";

/*
 * Generative "long hair" artwork: fine strands grouped into locks that fall
 * from a crown, fan over the shoulders and end in soft waves, with dark roots,
 * a band of shine and lighter balayage ends. Each lock sways gently from its
 * root and the whole head of hair leans slightly towards the mouse.
 * Decorative only; static with prefers-reduced-motion.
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
type Lock = { strands: Strand[]; sway: number; duration: number; delay: number; rootX: number; rootY: number };

function makeLocks(count: number, perLock: number, seed: number, width: [number, number], opacity: [number, number]): Lock[] {
  return Array.from({ length: count }, (_, l) => {
    const t = -1 + (2 * (l + 0.5)) / count + (rand(seed * 7 + l) - 0.5) * 0.06;
    const wave = (rand(seed * 11 + l) - 0.5) * 2;
    return {
      sway: r2(0.6 + rand(seed * 13 + l) * 1.1),
      duration: r2(6 + rand(seed * 17 + l) * 4),
      delay: r2(rand(seed * 19 + l) * 3),
      rootX: r1(CROWN_X + t * 70),
      rootY: r1(CROWN_Y + Math.abs(t) * 40),
      strands: Array.from({ length: perLock }, (_, s) => {
        const k = seed * 1000 + l * 50 + s;
        const j = (rand(k) - 0.5) * 2;
        return {
          d: hairPath(t + j * (0.9 / count), j, wave + (rand(k + 3) - 0.5) * 0.6),
          width: r2(width[0] + rand(k + 5) * (width[1] - width[0])),
          opacity: r2(opacity[0] + rand(k + 9) * (opacity[1] - opacity[0])),
        };
      }),
    };
  });
}

const LAYERS = [
  // Soft volume underneath
  { locks: makeLocks(14, 4, 1, [3.5, 6], [0.1, 0.2]), stroke: "url(#hair-deep)", depth: 0.4, blur: true },
  // Body of the hair
  { locks: makeLocks(22, 5, 2, [0.9, 1.8], [0.3, 0.55]), stroke: "url(#hair-body)", depth: 0.7, blur: false },
  // Fine top strands that catch the light
  { locks: makeLocks(26, 4, 3, [0.4, 0.9], [0.45, 0.85]), stroke: "url(#hair-shine)", depth: 1, blur: false },
];

function LockGroup({ lock, layerIndex, stroke, reduce }: { lock: Lock; layerIndex: number; stroke: string; reduce: boolean | null }) {
  return (
    <motion.g
      style={{ originX: `${lock.rootX}px`, originY: `${lock.rootY}px`, transformBox: "view-box" }}
      initial={reduce ? false : { opacity: 0 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, rotate: [-lock.sway, lock.sway, -lock.sway], skewX: [lock.sway * 0.6, -lock.sway * 0.6, lock.sway * 0.6] }}
      transition={{
        opacity: { duration: 1.8, delay: 0.2 + layerIndex * 0.25, ease: EASE },
        rotate: { duration: lock.duration, repeat: Infinity, ease: "easeInOut", delay: lock.delay },
        skewX: { duration: lock.duration * 1.3, repeat: Infinity, ease: "easeInOut", delay: lock.delay },
      }}
    >
      {lock.strands.map((s, i) => (
        <path key={i} d={s.d} fill="none" stroke={stroke} strokeWidth={s.width} strokeOpacity={s.opacity} strokeLinecap="round" />
      ))}
    </motion.g>
  );
}

function Layer({ layer, index, sx, sy, reduce }: { layer: (typeof LAYERS)[number]; index: number; sx: MotionValue<number>; sy: MotionValue<number>; reduce: boolean | null }) {
  const x = useTransform(sx, [-1, 1], [-14 * layer.depth, 14 * layer.depth]);
  const y = useTransform(sy, [-1, 1], [-6 * layer.depth, 6 * layer.depth]);
  return (
    <motion.g style={reduce ? undefined : { x, y }} filter={layer.blur ? "url(#hair-blur)" : undefined}>
      {layer.locks.map((lock, i) => (
        <LockGroup key={i} lock={lock} layerIndex={index} stroke={layer.stroke} reduce={reduce} />
      ))}
    </motion.g>
  );
}

export function Silk({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 30, damping: 20 });
  const sy = useSpring(my, { stiffness: 30, damping: 20 });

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
        {/* Dark roots → shine band → warm lengths → lighter balayage ends */}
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
        <filter id="hair-blur" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
      </defs>

      {LAYERS.map((layer, i) => (
        <Layer key={i} layer={layer} index={i} sx={sx} sy={sy} reduce={reduce} />
      ))}
    </svg>
  );
}
