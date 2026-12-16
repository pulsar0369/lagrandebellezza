"use client";

import { motion, useScroll, useSpring } from "motion/react";

/** Thin champagne bar at the top of the viewport showing reading progress. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-gradient-to-r from-champagne via-champagne-light to-champagne"
      style={{ scaleX }}
    />
  );
}
