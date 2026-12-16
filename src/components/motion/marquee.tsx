"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { useRef } from "react";

/**
 * Infinite marquee whose speed and direction follow the page's scroll
 * velocity. Purely decorative: hidden from assistive tech. With reduced
 * motion it renders as a static line.
 */
export function Marquee({ items, baseVelocity = -2.4, className }: { items: readonly string[]; baseVelocity?: number; className?: string }) {
  const reduce = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(velocity, [0, 1000], [0, 4], { clamp: false });
  const direction = useRef(1);
  // Four copies, so wrapping at -25% is seamless.
  const x = useTransform(baseX, (v) => `${(((v % 25) - 25) % 25)}%`);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const f = factor.get();
    if (f < 0) direction.current = -1;
    else if (f > 0) direction.current = 1;
    let move = direction.current * baseVelocity * (delta / 1000);
    move += direction.current * move * f;
    baseX.set(baseX.get() + move);
  });

  const row = (
    <>
      {items.map((item) => (
        <span key={item} className="flex shrink-0 items-center gap-10 pr-10">
          <span>{item}</span>
          <span className="inline-block size-2 rotate-45 bg-champagne" />
        </span>
      ))}
    </>
  );

  return (
    <div aria-hidden="true" className={["overflow-hidden whitespace-nowrap", className].filter(Boolean).join(" ")}>
      <motion.div className="flex w-max" style={{ x: reduce ? 0 : x }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex shrink-0">
            {row}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
