"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { ImageFrame } from "@/components/ui/image-frame";
import { cn } from "@/lib/cn";

export type ServiceIndexItem = {
  slug: string;
  name: string;
  summary: string | null;
  imagePath: string | null;
  imageAlt: string | null;
};

/**
 * Editorial numbered index of signature services. On desktop, hovering or
 * focusing a row swaps the preview image (no hover-only content: every row is
 * a normal link and the preview is decorative).
 */
export function ServiceIndex({ items }: { items: ServiceIndexItem[] }) {
  const [active, setActive] = useState(0);
  const current = items[active] ?? items[0];

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
      <div className="hidden lg:col-span-5 lg:block">
        <div className="sticky top-28">
          <div className="relative aspect-[4/5] w-full overflow-hidden">
            {items.map((item, i) => (
              <div
                key={item.slug}
                aria-hidden="true"
                className={cn(
                  "absolute inset-0 transition-[opacity,transform] duration-700 ease-[var(--ease-editorial)]",
                  i === active ? "scale-100 opacity-100" : "scale-[1.04] opacity-0",
                )}
              >
                <ImageFrame src={item.imagePath} alt="" sizes="40vw" className="h-full w-full" placeholderLabel={`Foto: ${item.name}`} />
              </div>
            ))}
          </div>
          {current?.summary ? <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-strong">{current.summary}</p> : null}
        </div>
      </div>

      <ol className="border-t border-espresso/15 lg:col-span-7">
        {items.map((item, i) => (
          <li key={item.slug} className="border-b border-espresso/15">
            <Link
              href={`/services/${item.slug}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="group grid grid-cols-[3rem_1fr_auto] items-center gap-4 py-7 sm:grid-cols-[4.5rem_1fr_auto] sm:py-9"
            >
              <span className="font-display text-lg italic text-champagne-deep">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span
                  className={cn(
                    "block font-display text-[clamp(1.9rem,1.2rem+2.6vw,3.4rem)] leading-[1.05] text-espresso transition-[transform,color] duration-500 ease-[var(--ease-editorial)] group-hover:translate-x-2 group-hover:text-mocha",
                    i === active && "lg:translate-x-2 lg:text-mocha",
                  )}
                >
                  {item.name}
                </span>
                {item.summary ? <span className="mt-2 block max-w-md text-sm text-muted-strong lg:hidden">{item.summary}</span> : null}
              </span>
              <ArrowRight
                aria-hidden="true"
                strokeWidth={1.25}
                className="size-6 -translate-x-2 text-espresso opacity-40 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100"
              />
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
