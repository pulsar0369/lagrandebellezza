import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BeforeAfterSlider } from "@/components/gallery/before-after-slider";
import { ImageFrame } from "@/components/ui/image-frame";
import { Reveal } from "@/components/ui/reveal";
import type { GalleryItem } from "@/lib/data/public";

export function FeaturedTransformations({ items }: { items: GalleryItem[] }) {
  const featured = [...items].sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
  const lead = featured.find((i) => i.kind === "before_after") ?? featured[0];
  const rest = featured.filter((i) => i.id !== lead.id).slice(0, 2);

  return (
    <section aria-labelledby="transformations-title" className="on-dark grain bg-espresso py-24 text-ivory sm:py-32 lg:py-40">
      <div className="container-editorial relative z-[2]">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <Reveal>
            <p className="flex items-center gap-4">
              <span className="section-index text-champagne-light">03</span>
              <span className="eyebrow text-champagne-light">Trasformazioni</span>
            </p>
            <h2 id="transformations-title" className="mt-6 max-w-2xl text-display-md text-ivory">
              Il nostro lavoro, <em className="font-light">da vicino.</em>
            </h2>
          </Reveal>
          <Link href="/transformations" className="link-draw eyebrow inline-flex items-center gap-3 self-start text-ivory lg:self-auto">
            Tutte le trasformazioni <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.25} />
          </Link>
        </div>

        <div className="mt-16 grid gap-6 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-7">
            <figure>
              {lead.kind === "before_after" ? (
                <BeforeAfterSlider
                  beforeSrc={lead.before_image_path}
                  beforeAlt={lead.before_image_alt}
                  afterSrc={lead.image_path}
                  afterAlt={lead.image_alt}
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  className="aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5]"
                />
              ) : (
                <ImageFrame src={lead.image_path} alt={lead.image_alt} sizes="(min-width: 1024px) 55vw, 100vw" className="aspect-[4/5]" />
              )}
              {lead.title ? (
                <figcaption className="mt-4 flex items-baseline justify-between gap-6">
                  <span className="font-display text-2xl">{lead.title}</span>
                  {lead.category ? <span className="eyebrow text-[0.6rem] text-ivory/70">{lead.category.name}</span> : null}
                </figcaption>
              ) : null}
            </figure>
          </Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:gap-8">
            {rest.map((item, i) => (
              <Reveal key={item.id} delay={0.12 * (i + 1)}>
                <figure>
                  <ImageFrame src={item.image_path} alt={item.image_alt} sizes="(min-width: 1024px) 35vw, 50vw" className="aspect-[4/3]" />
                  {item.title ? <figcaption className="mt-3 font-display text-xl">{item.title}</figcaption> : null}
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
