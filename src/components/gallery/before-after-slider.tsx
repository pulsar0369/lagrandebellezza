"use client";

import { useCallback, useId, useRef, useState } from "react";
import { ImageFrame } from "@/components/ui/image-frame";
import { cn } from "@/lib/cn";

type Props = {
  beforeSrc: string | null;
  beforeAlt: string | null;
  afterSrc: string | null;
  afterAlt: string | null;
  sizes: string;
  className?: string;
  priority?: boolean;
};

/**
 * Before/after comparison. Works with mouse and touch (pointer events with
 * capture) and with the keyboard / assistive tech through a native range
 * input (arrow keys, Home/End, PageUp/PageDown).
 */
export function BeforeAfterSlider({ beforeSrc, beforeAlt, afterSrc, afterAlt, sizes, className, priority }: Props) {
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputId = useId();

  const updateFromClientX = useCallback((clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, pct)));
  }, []);

  return (
    <div className={cn("select-none", className)}>
      <div
        ref={containerRef}
        className={cn("relative h-full w-full touch-pan-y overflow-hidden", dragging ? "cursor-grabbing" : "cursor-ew-resize")}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (dragging) updateFromClientX(e.clientX);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        data-testid="before-after"
      >
        {/* After (full) */}
        <ImageFrame src={afterSrc} alt={afterAlt} sizes={sizes} priority={priority} className="absolute inset-0" placeholderLabel="Dopo" tone="sand" />
        {/* Before (clipped) */}
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }} aria-hidden={position === 0}>
          <ImageFrame src={beforeSrc} alt={beforeAlt} sizes={sizes} priority={priority} className="absolute inset-0" placeholderLabel="Prima" tone="mocha" />
        </div>

        <span className="eyebrow pointer-events-none absolute left-4 top-4 bg-espresso/70 px-2.5 py-1 text-[0.6rem] text-ivory backdrop-blur-sm">Prima</span>
        <span className="eyebrow pointer-events-none absolute right-4 top-4 bg-ivory/80 px-2.5 py-1 text-[0.6rem] text-espresso backdrop-blur-sm">Dopo</span>

        {/* Divider + handle */}
        <div className="pointer-events-none absolute inset-y-0 w-px bg-ivory/90" style={{ left: `${position}%` }} aria-hidden="true">
          <div className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/80 bg-espresso/40 text-ivory backdrop-blur-md">
            <svg width="22" height="10" viewBox="0 0 22 10" fill="none" aria-hidden="true">
              <path d="M5 1 1 5l4 4M17 1l4 4-4 4" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          </div>
        </div>
      </div>
      <label htmlFor={inputId} className="sr-only">
        Confronto prima e dopo: sposta per rivelare
      </label>
      <input
        id={inputId}
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(position)}
        onChange={(e) => setPosition(Number(e.target.value))}
        aria-valuetext={`${Math.round(position)}% prima`}
        className="peer sr-only"
      />
      <p aria-hidden="true" className="mt-3 hidden text-xs text-muted-strong peer-focus-visible:block">
        Usa le frecce ← → per confrontare.
      </p>
    </div>
  );
}
