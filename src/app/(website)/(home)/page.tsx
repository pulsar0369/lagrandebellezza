import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  getActivePromotions,
  getGalleryItems,
  getInstagramPosts,
  getServiceCategories,
  getServices,
  getSiteSettings,
  getTeamMembers,
  getTestimonials,
} from "@/lib/data/public";
import { resolveFreshaUrl } from "@/lib/booking/fresha";
import { buildMetadata } from "@/lib/seo/metadata";
import { JsonLd, hairSalonJsonLd } from "@/lib/seo/json-ld";
import { Hero } from "@/components/home/hero";
import { Manifesto } from "@/components/home/manifesto";
import { ServiceIndex } from "@/components/home/service-index";
import { FeaturedTransformations } from "@/components/home/featured-transformations";
import { Philosophy } from "@/components/home/philosophy";
import { TeamPreview } from "@/components/home/team-preview";
import { Testimonials } from "@/components/home/testimonials";
import { InstagramShowcase } from "@/components/home/instagram-showcase";
import { BookingCta } from "@/components/home/booking-cta";
import { PromotionBand } from "@/components/home/promotion-band";
import { Marquee, Reveal } from "@/components/motion";

const marqueeWords = ["Tagli su misura", "Colore", "Balayage", "Biondi", "Trattamenti", "Consulenza"] as const;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildMetadata({ settings, path: "/" });
}

async function Promotions() {
  const promotions = await getActivePromotions();
  return promotions[0] ? <PromotionBand promotion={promotions[0]} /> : null;
}

export default async function HomePage() {
  const [settings, services, categories, gallery, team, testimonials, instagram] = await Promise.all([
    getSiteSettings(),
    getServices(),
    getServiceCategories(),
    getGalleryItems(),
    getTeamMembers(),
    getTestimonials(),
    getInstagramPosts(),
  ]);
  const bookingUrl = resolveFreshaUrl({ settingsUrl: settings.fresha_booking_url });

  const featured = services.filter((s) => s.is_featured);
  const signature = (featured.length ? featured : services).slice(0, 6).map((s) => ({
    slug: s.slug,
    name: s.name,
    summary: s.short_description,
    imagePath: s.image_path,
    imageAlt: s.image_alt,
  }));

  return (
    <>
      <JsonLd data={hairSalonJsonLd(settings, bookingUrl)} />
      <Hero settings={settings} bookingUrl={bookingUrl} />
      <div className="border-y border-espresso/10 bg-ivory-deep py-6 font-display text-[clamp(1.8rem,1.2rem+2.4vw,3.4rem)] italic leading-none text-espresso/80">
        <Marquee items={marqueeWords} />
      </div>
      <Suspense fallback={null}>
        <Promotions />
      </Suspense>
      <Manifesto settings={settings} />

      {signature.length ? (
        <section aria-labelledby="services-title" className="pb-24 sm:pb-32 lg:pb-40">
          <div className="container-editorial">
            <div className="mb-14 flex flex-col justify-between gap-8 lg:mb-20 lg:flex-row lg:items-end">
              <Reveal>
                <p className="flex items-center gap-4">
                  <span className="section-index">02</span>
                  <span className="eyebrow text-mocha">Servizi d&apos;autore</span>
                </p>
                <h2 id="services-title" className="mt-6 max-w-2xl text-display-md text-espresso">
                  Ogni servizio, <em className="font-light">un progetto su misura.</em>
                </h2>
              </Reveal>
              <Link href="/services" className="link-draw eyebrow inline-flex items-center gap-3 self-start text-espresso lg:self-auto">
                {categories.length ? "Tutti i servizi" : "Scopri i servizi"} <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.25} />
              </Link>
            </div>
            <ServiceIndex items={signature} />
          </div>
        </section>
      ) : null}

      {gallery.length ? <FeaturedTransformations items={gallery} /> : null}
      <Philosophy settings={settings} />
      {team.length ? <TeamPreview members={team} /> : null}
      {testimonials.length ? <Testimonials items={testimonials} /> : null}
      {instagram.length || settings.instagram_url ? <InstagramShowcase posts={instagram} profileUrl={settings.instagram_url} /> : null}
      <BookingCta settings={settings} bookingUrl={bookingUrl} />
    </>
  );
}
