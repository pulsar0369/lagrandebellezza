import type { Metadata } from "next";
import { getGalleryItems, getSiteSettings } from "@/lib/data/public";
import { buildMetadata } from "@/lib/seo/metadata";
import { resolveFreshaUrl } from "@/lib/booking/fresha";
import { toGalleryEntries } from "@/lib/gallery";
import { PageIntro } from "@/components/layout/breadcrumbs";
import { GalleryBrowser } from "@/components/gallery/gallery-browser";
import { BookingCta } from "@/components/home/booking-cta";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildMetadata({
    settings,
    title: "Trasformazioni",
    description: "Prima e dopo: balayage, biondi, colore e tagli realizzati nel nostro salone ad Arese.",
    path: "/transformations",
  });
}

export default async function TransformationsPage() {
  const [settings, items] = await Promise.all([getSiteSettings(), getGalleryItems()]);
  const bookingUrl = resolveFreshaUrl({ settingsUrl: settings.fresha_booking_url });
  return (
    <>
      <PageIntro
        breadcrumbs={[{ name: "Trasformazioni", path: "/transformations" }]}
        eyebrow="Portfolio"
        title="Trasformazioni"
        intro="Una selezione del nostro lavoro in salone. Trascina il cursore per confrontare il prima e il dopo."
      />
      <section className="container-editorial pb-24 sm:pb-32">
        {items.length ? (
          <GalleryBrowser items={toGalleryEntries(items)} />
        ) : (
          <div className="border-t border-espresso/15 pt-12">
            <p className="max-w-xl text-lg text-muted-strong">Il portfolio è in preparazione: presto qui le trasformazioni realizzate in salone.</p>
          </div>
        )}
      </section>
      <BookingCta settings={settings} bookingUrl={bookingUrl} source="transformations-cta" />
    </>
  );
}
