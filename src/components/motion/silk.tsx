"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect } from "react";
import { EASE } from "./easing";

/*
 * Generative "silk strands" artwork: flowing curves that draw themselves in,
 * sway slowly and lean towards the mouse. It is the hero's visual until the
 * salon uploads real photography, and it never pretends to be a photo.
 */

const STRANDS = Array.from({ length: 18 }, (_, i) => {
  const t = i / 17;
  const x0 = 40 + t * 520;
  const c1x = 80 + t * 260 + Math.sin(i * 1.7) * 60;
  const c2x = 380 + t * 200 + Math.cos(i * 1.3) * 80;
  const x1 = 300 + t * 300;
  return {
    d: `M ${x0} -20 C ${c1x} ${220 + Math.sin(i) * 60}, ${c2x} ${420 + Math.cos(i * 0.8) * 80}, ${x1} 820`,
    width: 0.6 + (i % 4) * 0.35,
    opacity: 0.18 + (i % 5) * 0.09,
    delay: 0.2 + i * 0.06,
  };
});

export function Silk({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 40, damping: 20 });
  const sy = useSpring(my, { stiffness: 40, damping: 20 });
  const rotate = useTransform(sx, [-1, 1], [-4, 4]);
  const x = useTransform(sx, [-1, 1], [-24, 24]);
  const y = useTransform(sy, [-1, 1], [-16, 16]);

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
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 640 800"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      style={reduce ? undefined : { rotate, x, y }}
    >
      <defs>
        <linearGradient id="silk-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e9d9bf" />
          <stop offset="55%" stopColor="#c9b393" />
          <stop offset="100%" stopColor="#8a6a52" />
        </linearGradient>
      </defs>
      <g className={reduce ? undefined : "animate-silk-sway"} style={{ transformOrigin: "50% 0%" }}>
        {STRANDS.map((s, i) => (
          <motion.path
            key={i}
            d={s.d}
            fill="none"
            stroke="url(#silk-grad)"
            strokeWidth={s.width}
            strokeLinecap="round"
            initial={reduce ? false : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: s.opacity }}
            transition={{ duration: 2.4, delay: s.delay, ease: EASE }}
          />
        ))}
      </g>
    </motion.svg>
  );
}
