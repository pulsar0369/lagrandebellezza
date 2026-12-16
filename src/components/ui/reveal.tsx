"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

/*
 * Always render the motion element (server and client must match, otherwise the
 * server's hidden starting style would survive hydration). With reduced motion
 * the content still appears as it enters the viewport, but instantly, with no
 * movement. A <noscript> rule in the site layout keeps it visible without JS.
 */

const EASE = [0.22, 1, 0.36, 1] as const;

/** Gentle fade-and-rise as content enters the viewport. Honors reduced motion. */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li" | "section" | "article";
}) {
  const reduce = useReducedMotion();
  const Component = motion[as];
  return (
    <Component
      className={className}
      data-reveal=""
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={reduce ? { duration: 0 } : { duration: 1, delay, ease: EASE }}
    >
      {children}
    </Component>
  );
}

/** Image curtain reveal (clip-path wipe). */
export function RevealImage({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      data-reveal=""
      initial={{ clipPath: "inset(12% 0% 12% 0%)", opacity: 0.4 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={reduce ? { duration: 0 } : { duration: 1.4, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
