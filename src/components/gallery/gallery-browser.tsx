"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { ImageFrame } from "@/components/ui/image-frame";
import { BeforeAfterSlider } from "./before-after-slider";
import { publicImageUrl } from "@/lib/storage";
import { cn } from "@/lib/cn";

import type { GalleryEntry } from "@/lib/gallery";

export type { GalleryEntry };


const ASPECTS = ["aspect-[4/5]", "aspect-[3/4]", "aspect-square", "aspect-[4/5]", "aspect-[2/3]"];

export function GalleryBrowser({ items }: { items: GalleryEntry[] }) {
  const categories = useMemo(() => {
    const map = new Map<string, string>();
    items.forEach((i) => i.categorySlug && i.categoryName && map.set(i.categorySlug, i.categoryName));
    return [...map.entries()];
  }, [items]);
  const [filter, setFilter] = useState<string>("all");
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const visible = filter === "all" ? items : items.filter((i) => i.categorySlug === filter);
  const current = openIndex !== null ? visible[openIndex] : null;

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (openIndex !== null && !d.open) d.showModal();
    if (openIndex === null && d.open) d.close();
  }, [openIndex]);

  const step = (delta: number) =>
    setOpenIndex((i) => (i === null ? i : (i + delta + visible.length) % visible.length));

  return (
    <div>
      {categories.length > 1 ? (
        <div role="group" aria-label="Filtra per servizio" className="-mx-1 mb-12 flex gap-2 overflow-x-auto px-1 pb-2">
          {[["all", "Tutti"] as [string, string], ...categories].map(([slug, name]) => (
            <button
              key={slug}
              type="button"
              aria-pressed={filter === slug}
              onClick={() => setFilter(slug)}
              className={cn(
                "min-h-11 shrink-0 border px-5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] transition-colors duration-300",
                filter === slug ? "border-espresso bg-espresso text-ivory" : "border-espresso/25 text-espresso hover:border-espresso",
              )}
            >
              {name}
            </button>
          ))}
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">
        {visible.length} lavori visualizzati
      </p>

      <ul className="columns-1 gap-5 sm:columns-2 lg:columns-3 lg:gap-7">
        {visible.map((item, i) => (
          <li key={item.id} className="mb-5 break-inside-avoid lg:mb-7">
            {item.kind === "before_after" ? (
              <figure>
                <BeforeAfterSlider
                  beforeSrc={item.beforePath}
                  beforeAlt={item.beforeAlt}
                  afterSrc={item.imagePath}
                  afterAlt={item.imageAlt}
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                  className={ASPECTS[i % ASPECTS.length]}
                />
                <figcaption className="mt-3 flex items-baseline justify-between gap-4">
                  <span className="font-display text-xl text-espresso">{item.title ?? "Trasformazione"}</span>
                  <button
                    type="button"
                    className="eyebrow shrink-0 text-[0.6rem] text-mocha underline-offset-4 hover:underline"
                    onClick={(e) => {
                      triggerRef.current = e.currentTarget;
                      setOpenIndex(i);
                    }}
                  >
                    Ingrandisci
                  </button>
                </figcaption>
              </figure>
            ) : (
              <button
                type="button"
                className="group block w-full text-left"
                onClick={(e) => {
                  triggerRef.current = e.currentTarget;
                  setOpenIndex(i);
                }}
                aria-label={`Apri ${item.title ?? item.imageAlt}`}
              >
                <ImageFrame
                  src={item.imagePath}
                  alt={item.imageAlt}
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                  className={ASPECTS[i % ASPECTS.length]}
                  imageClassName="transition-transform duration-[1.2s] ease-[var(--ease-editorial)] group-hover:scale-[1.04]"
                />
                {item.title || item.categoryName ? (
                  <span className="mt-3 flex items-baseline justify-between gap-4">
                    <span className="font-display text-xl text-espresso">{item.title}</span>
                    {item.categoryName ? <span className="eyebrow shrink-0 text-[0.6rem] text-muted-strong">{item.categoryName}</span> : null}
                  </span>
                ) : null}
              </button>
            )}
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        onClose={() => {
          setOpenIndex(null);
          triggerRef.current?.focus();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        aria-label={current?.title ?? "Immagine"}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-espresso/97 p-0 text-ivory backdrop:bg-espresso/80"
      >
        {current ? (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-4 py-3 sm:px-8">
              <p className="eyebrow text-[0.62rem] text-ivory/70">
                {openIndex! + 1} / {visible.length}
              </p>
              <button type="button" onClick={() => setOpenIndex(null)} className="flex h-11 w-11 items-center justify-center" aria-label="Chiudi">
                <X aria-hidden="true" strokeWidth={1.25} />
              </button>
            </div>
            <div className="relative mx-auto flex w-full max-w-6xl flex-1 items-center px-4 sm:px-16">
              <div className="relative h-full max-h-[78vh] w-full">
                {current.kind === "before_after" ? (
                  <BeforeAfterSlider
                    beforeSrc={current.beforePath}
                    beforeAlt={current.beforeAlt}
                    afterSrc={current.imagePath}
                    afterAlt={current.imageAlt}
                    sizes="90vw"
                    className="h-full"
                  />
                ) : publicImageUrl(current.imagePath) ? (
                  <Image src={publicImageUrl(current.imagePath)!} alt={current.imageAlt} fill sizes="90vw" quality={80} className="object-contain" />
                ) : null}
              </div>
              {visible.length > 1 ? (
                <>
                  <button type="button" onClick={() => step(-1)} aria-label="Precedente" className="absolute left-1 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center sm:left-3">
                    <ChevronLeft aria-hidden="true" strokeWidth={1.25} />
                  </button>
                  <button type="button" onClick={() => step(1)} aria-label="Successiva" className="absolute right-1 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center sm:right-3">
                    <ChevronRight aria-hidden="true" strokeWidth={1.25} />
                  </button>
                </>
              ) : null}
            </div>
            <div className="mx-auto w-full max-w-3xl px-6 py-6 text-center">
              {current.title ? <p className="font-display text-2xl">{current.title}</p> : null}
              {current.description ? <p className="mt-2 text-sm text-ivory/70">{current.description}</p> : null}
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
