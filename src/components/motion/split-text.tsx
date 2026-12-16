"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ElementType } from "react";
import { EASE } from "./easing";

type Props = {
  text: string;
  as?: ElementType;
  className?: string;
  /** Classes applied to each word (e.g. italic accents). */
  wordClassName?: string;
  delay?: number;
  stagger?: number;
  /** "mount" animates immediately (hero); "view" waits for the viewport. */
  trigger?: "mount" | "view";
  id?: string;
};

/**
 * Masked word-by-word reveal. Screen readers get the plain sentence via
 * aria-label; the animated word spans are hidden from assistive tech.
 */
export function SplitText({
  text,
  as: Tag = "span",
  className,
  wordClassName,
  delay = 0,
  stagger = 0.06,
  trigger = "view",
  id,
}: Props) {
  const reduce = useReducedMotion();
  const words = text.trim().split(/\s+/);
  const animate = { y: "0%", rotate: 0, opacity: 1 };
  const motionProps =
    trigger === "mount"
      ? { animate }
      : { whileInView: animate, viewport: { once: true, margin: "0px 0px -10% 0px" } };

  return (
    <Tag id={id} className={className} aria-label={text}>
      {words.map((word, i) => (
        <span key={`${word}-${i}`} aria-hidden="true" className="inline-block overflow-hidden pb-[0.12em] align-bottom -mb-[0.12em]">
          <motion.span
            data-reveal=""
            className={["inline-block will-change-transform", wordClassName].filter(Boolean).join(" ")}
            initial={{ y: "110%", rotate: 4, opacity: 0 }}
            {...motionProps}
            transition={reduce ? { duration: 0 } : { duration: 1.1, ease: EASE, delay: delay + i * stagger }}
          >
            {word}
          </motion.span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
