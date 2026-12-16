import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getServiceCategories, getServices, getSiteSettings } from "@/lib/data/public";
import { buildMetadata } from "@/lib/seo/metadata";
import { resolveFreshaUrl } from "@/lib/booking/fresha";
import { formatPrice } from "@/lib/format";
import { PageIntro } from "@/components/layout/breadcrumbs";
import { ImageFrame } from "@/components/ui/image-frame";
import { Reveal } from "@/components/ui/reveal";
import { FreshaBookingButton } from "@/components/booking/fresha-booking-button";
import { BookingCta } from "@/components/home/booking-cta";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildMetadata({
    settings,
    title: "Servizi",
    description: "Taglio, colore, balayage, biondi e trattamenti per capelli ad Arese (Milano). Scopri i servizi e prenota online.",
    path: "/services",
  });
}

export default async function ServicesPage() {
  const [settings, categories, services] = await Promise.all([getSiteSettings(), getServiceCategories(), getServices()]);
  const globalUrl = resolveFreshaUrl({ settingsUrl: settings.fresha_booking_url });
  const uncategorised = services.filter((s) => !s.category || !categories.some((c) => c.id === s.category?.id));
  const groups = [
    ...categories.map((c) => ({ category: c, items: services.filter((s) => s.category?.id === c.id) })),
    ...(uncategorised.length ? [{ category: null, items: uncategorised }] : []),
  ].filter((g) => g.items.length || g.category);

  return (
    <>
      <PageIntro
        breadcrumbs={[{ name: "Servizi", path: "/services" }]}
        eyebrow="Servizi"
        title="L’arte del capello, in ogni dettaglio."
        intro="Ogni servizio inizia da una consulenza: ascoltiamo, osserviamo e costruiamo con te il risultato più adatto."
      />

      {groups.length === 0 ? (
        <section className="container-editorial pb-24">
          <p className="max-w-xl text-muted-strong">Il catalogo dei servizi è in aggiornamento. Contattaci o prenota direttamente online.</p>
          <div className="mt-8">
            <FreshaBookingButton href={globalUrl} source="services-empty" />
          </div>
        </section>
      ) : (
        <div className="pb-24 sm:pb-32">
          {groups.map(({ category, items }, gi) => (
            <section
              key={category?.id ?? "altro"}
              id={category?.slug}
              aria-labelledby={`cat-${category?.slug ?? "altro"}`}
              className="scroll-mt-24 border-t border-espresso/10 py-16 sm:py-20"
            >
              <div className="container-editorial grid gap-10 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <div className="lg:sticky lg:top-28">
                    <p className="section-index">{String(gi + 1).padStart(2, "0")}</p>
                    <h2 id={`cat-${category?.slug ?? "altro"}`} className="mt-3 text-display-sm text-espresso">
                      {category?.name ?? "Altri servizi"}
                    </h2>
                    {category?.description ? <p className="mt-4 max-w-sm leading-relaxed text-muted-strong">{category.description}</p> : null}
                  </div>
                </div>
                <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:col-span-8">
                  {items.length === 0 ? (
                    <li className="text-sm text-muted-strong">Servizi di questa categoria in aggiornamento.</li>
                  ) : (
                    items.map((s, i) => {
                      const price = formatPrice(s.price_from);
                      return (
                        <Reveal as="li" key={s.id} delay={0.06 * (i % 2)}>
                          <article className="group flex h-full flex-col">
                            <Link href={`/services/${s.slug}`} className="block" tabIndex={-1} aria-hidden="true">
                              <ImageFrame
                                src={s.image_path}
                                alt={s.image_alt}
                                sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                                className="aspect-[4/5]"
                                imageClassName="transition-transform duration-[1.2s] ease-[var(--ease-editorial)] group-hover:scale-[1.04]"
                                placeholderLabel={`Foto: ${s.name}`}
                              />
                            </Link>
                            <h3 className="mt-6 font-display text-3xl leading-tight text-espresso">
                              <Link href={`/services/${s.slug}`} className="link-draw">
                                {s.name}
                              </Link>
                            </h3>
                            {s.short_description ? <p className="mt-3 flex-1 leading-relaxed text-muted-strong">{s.short_description}</p> : <div className="flex-1" />}
                            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-espresso/10 pt-4 text-sm">
                              <span className="text-espresso-soft">
                                {price ? <>da <strong className="font-semibold text-espresso">{price}</strong></> : null}
                                {price && s.duration_minutes ? " · " : null}
                                {s.duration_minutes ? `${s.duration_minutes} min` : null}
                              </span>
                              <Link href={`/services/${s.slug}`} className="eyebrow inline-flex items-center gap-2 text-[0.62rem] text-espresso">
                                Scopri <ArrowRight aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
                                <span className="sr-only">{s.name}</span>
                              </Link>
                            </div>
                          </article>
                        </Reveal>
                      );
                    })
                  )}
                </ul>
              </div>
            </section>
          ))}
        </div>
      )}
      <BookingCta settings={settings} bookingUrl={globalUrl} source="services-cta" />
    </>
  );
}
