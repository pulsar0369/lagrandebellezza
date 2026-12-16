"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";

function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <motion.span style={{ opacity }} className="inline-block">
      {word}
    </motion.span>
  );
}

/**
 * Words light up one after another as the paragraph scrolls through the
 * viewport. Static (fully visible) with reduced motion.
 */
export function ScrollHighlight({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = text.trim().split(/\s+/);

  if (reduce) return <p className={className}>{text}</p>;

  return (
    <p ref={ref} className={className} aria-label={text}>
      {words.map((word, i) => {
        const start = i / words.length;
        return (
          <span key={`${word}-${i}`} aria-hidden="true">
            <Word word={word} progress={scrollYProgress} range={[start, Math.min(1, start + 1.5 / words.length)]} />
            {i < words.length - 1 ? " " : null}
          </span>
        );
      })}
    </p>
  );
}
