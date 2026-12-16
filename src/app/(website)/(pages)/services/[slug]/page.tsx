import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGalleryItems, getServiceBySlug, getServices, getSiteSettings } from "@/lib/data/public";
import { buildMetadata, absoluteUrl } from "@/lib/seo/metadata";
import { JsonLd } from "@/lib/seo/json-ld";
import { resolveFreshaUrl } from "@/lib/booking/fresha";
import { formatPrice } from "@/lib/format";
import { atLeastOne } from "@/lib/static-params";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ImageFrame } from "@/components/ui/image-frame";
import { Markdown } from "@/components/ui/markdown";
import { FreshaBookingButton } from "@/components/booking/fresha-booking-button";
import { BeforeAfterSlider } from "@/components/gallery/before-after-slider";
import { Reveal } from "@/components/ui/reveal";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const services = await getServices();
  return atLeastOne(services.map((s) => s.slug));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [settings, service] = await Promise.all([getSiteSettings(), getServiceBySlug(slug)]);
  if (!service) return { title: "Servizio non trovato", robots: { index: false } };
  return buildMetadata({
    settings,
    title: service.seo_title ?? `${service.name} ad Arese`,
    description: service.seo_description ?? service.short_description,
    path: `/services/${service.slug}`,
    image: service.image_path,
  });
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const [settings, service, services, gallery] = await Promise.all([getSiteSettings(), getServiceBySlug(slug), getServices(), getGalleryItems()]);
  if (!service) notFound();

  const bookingUrl = resolveFreshaUrl({ serviceUrl: service.fresha_url, serviceSlug: service.slug, settingsUrl: settings.fresha_booking_url });
  const price = formatPrice(service.price_from);
  const related = gallery.filter((g) => g.service_id === service.id || (service.category && g.category_id === service.category.id)).slice(0, 3);
  const others = services.filter((s) => s.id !== service.id && s.category?.id === service.category?.id).slice(0, 3);

  const serviceLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    serviceType: service.category?.name ?? service.name,
    url: absoluteUrl(`/services/${service.slug}`),
    provider: { "@id": absoluteUrl("/#salon") },
    areaServed: { "@type": "City", name: "Arese" },
    ...(service.short_description ? { description: service.short_description } : {}),
    ...(service.price_from !== null
      ? { offers: { "@type": "Offer", priceCurrency: "EUR", price: service.price_from, priceSpecification: { "@type": "PriceSpecification", minPrice: service.price_from, priceCurrency: "EUR" } } }
      : {}),
  };

  return (
    <>
      <JsonLd data={serviceLd} />
      <section className="container-editorial grid gap-12 pb-20 pt-32 sm:pt-40 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-6 lg:pt-6">
          <Breadcrumbs items={[{ name: "Servizi", path: "/services" }, { name: service.name, path: `/services/${service.slug}` }]} />
          {service.category ? <p className="eyebrow mt-12 text-mocha">{service.category.name}</p> : null}
          <h1 className="mt-5 text-display-lg text-espresso">{service.name}</h1>
          {service.short_description ? <p className="mt-8 max-w-xl font-display text-2xl italic leading-snug text-espresso-soft">{service.short_description}</p> : null}

          {price || service.duration_minutes ? (
            <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-4 border-y border-espresso/15 py-6">
              {price ? (
                <div>
                  <dt className="eyebrow text-[0.62rem] text-muted-strong">A partire da</dt>
                  <dd className="mt-1 font-display text-3xl text-espresso">{price}</dd>
                  {service.price_note ? <dd className="mt-1 text-xs text-muted-strong">{service.price_note}</dd> : null}
                </div>
              ) : null}
              {service.duration_minutes ? (
                <div>
                  <dt className="eyebrow text-[0.62rem] text-muted-strong">Durata indicativa</dt>
                  <dd className="mt-1 font-display text-3xl text-espresso">{service.duration_minutes} min</dd>
                </div>
              ) : null}
            </dl>
          ) : null}

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <FreshaBookingButton href={bookingUrl} label="Prenota questo servizio" source={`service:${service.slug}`} target={service.slug} serviceName={service.name} size="lg" />
            <Link href="/contact" className="inline-flex min-h-14 items-center justify-center px-6 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-espresso underline-offset-8 hover:underline">
              Fai una domanda
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6">
          <ImageFrame
            src={service.image_path}
            alt={service.image_alt}
            sizes="(min-width: 1024px) 45vw, 100vw"
            priority
            className="aspect-[4/5] w-full lg:sticky lg:top-28"
            placeholderLabel={`Foto: ${service.name}`}
          />
        </div>
      </section>

      {service.description ? (
        <section className="container-editorial pb-24">
          <div className="mx-auto max-w-2xl">
            <Markdown source={service.description} className="prose-editorial" />
          </div>
        </section>
      ) : null}

      {related.length ? (
        <section aria-labelledby="related-work" className="bg-ivory-deep py-20 sm:py-28">
          <div className="container-editorial">
            <h2 id="related-work" className="text-display-sm text-espresso">
              Lavori realizzati
            </h2>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((g, i) => (
                <Reveal as="li" key={g.id} delay={0.08 * i}>
                  {g.kind === "before_after" ? (
                    <BeforeAfterSlider beforeSrc={g.before_image_path} beforeAlt={g.before_image_alt} afterSrc={g.image_path} afterAlt={g.image_alt} sizes="(min-width: 1024px) 30vw, 50vw" className="aspect-[4/5]" />
                  ) : (
                    <ImageFrame src={g.image_path} alt={g.image_alt} sizes="(min-width: 1024px) 30vw, 50vw" className="aspect-[4/5]" />
                  )}
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {others.length ? (
        <section aria-labelledby="other-services" className="container-editorial py-20 sm:py-28">
          <h2 id="other-services" className="eyebrow text-mocha">
            Potrebbe interessarti anche
          </h2>
          <ul className="mt-8 divide-y divide-espresso/15 border-y border-espresso/15">
            {others.map((s) => (
              <li key={s.id}>
                <Link href={`/services/${s.slug}`} className="group flex items-baseline justify-between gap-6 py-6">
                  <span className="font-display text-3xl text-espresso transition-colors group-hover:text-mocha">{s.name}</span>
                  <span aria-hidden="true" className="text-mocha transition-transform group-hover:translate-x-1">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
