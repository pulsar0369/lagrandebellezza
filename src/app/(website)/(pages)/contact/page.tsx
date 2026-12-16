import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/public";
import { buildMetadata } from "@/lib/seo/metadata";
import { resolveFreshaUrl } from "@/lib/booking/fresha";
import { directionsUrl, formatOpeningHours, fullAddress, telHref } from "@/lib/format";
import { PageIntro } from "@/components/layout/breadcrumbs";
import { ContactForm } from "@/components/forms/contact-form";
import { FreshaBookingButton } from "@/components/booking/fresha-booking-button";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildMetadata({ settings, title: "Contatti", description: "Contatta La Grande Bellezza Hair & Beauty ad Arese: indirizzo, orari, telefono e modulo di contatto. Prenota online su Fresha.", path: "/contact" });
}

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const bookingUrl = resolveFreshaUrl({ settingsUrl: settings.fresha_booking_url });
  const address = fullAddress(settings);
  const directions = directionsUrl(settings);
  const hours = formatOpeningHours(settings.openingHours);

  return (
    <>
      <PageIntro breadcrumbs={[{ name: "Contatti", path: "/contact" }]} eyebrow="Contatti" title="Parliamone." intro="Per prenotare, il modo più rapido è Fresha. Per domande, consulenze o richieste particolari, scrivici." />
      <section className="container-editorial grid gap-16 pb-24 sm:pb-32 lg:grid-cols-12">
        <aside className="space-y-12 lg:col-span-4" aria-label="Informazioni di contatto">
          <div className="bg-espresso p-8 text-ivory on-dark">
            <p className="eyebrow text-champagne-light">Prenotazioni</p>
            <p className="mt-4 font-display text-3xl leading-tight">Scegli giorno e orario in pochi istanti.</p>
            <div className="mt-8">
              <FreshaBookingButton href={bookingUrl} source="contact-page" variant="light" className="w-full" />
            </div>
          </div>

          <div>
            <h2 className="eyebrow text-mocha">Dove siamo</h2>
            <address className="mt-4 space-y-2 not-italic leading-relaxed text-espresso">
              {address ? <p className="font-display text-2xl">{address}</p> : <p className="text-muted-strong">Indirizzo in aggiornamento.</p>}
              {directions ? (
                <p>
                  <a href={directions} target="_blank" rel="noopener noreferrer" className="link-draw text-sm font-semibold uppercase tracking-[0.16em]">
                    Indicazioni stradali
                  </a>
                </p>
              ) : null}
            </address>
          </div>

          {settings.phone || settings.email || settings.instagram_url || settings.whatsapp ? (
            <div>
              <h2 className="eyebrow text-mocha">Contatti diretti</h2>
              <ul className="mt-4 space-y-2 text-espresso">
                {settings.phone ? (
                  <li>
                    <a href={telHref(settings.phone)} className="link-draw">
                      Tel. {settings.phone}
                    </a>
                  </li>
                ) : null}
                {settings.whatsapp ? (
                  <li>
                    <a href={`https://wa.me/${settings.whatsapp.replace(/[^\d]/g, "")}`} target="_blank" rel="noopener noreferrer" className="link-draw">
                      WhatsApp
                    </a>
                  </li>
                ) : null}
                {settings.email ? (
                  <li>
                    <a href={`mailto:${settings.email}`} className="link-draw">
                      {settings.email}
                    </a>
                  </li>
                ) : null}
                {settings.instagram_url ? (
                  <li>
                    <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="link-draw">
                      Instagram
                    </a>
                  </li>
                ) : null}
              </ul>
            </div>
          ) : null}

          <div>
            <h2 className="eyebrow text-mocha">Orari</h2>
            {hours.length ? (
              <dl className="mt-4 space-y-1.5 text-sm">
                {hours.map((h) => (
                  <div key={h.key} className="flex justify-between gap-6 border-b border-espresso/10 pb-1.5">
                    <dt className="text-espresso-soft">{h.label}</dt>
                    <dd className={h.closed ? "text-muted-strong" : "text-espresso"}>{h.text}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-4 text-sm text-muted-strong">Orari in aggiornamento: la disponibilità è sempre visibile su Fresha.</p>
            )}
          </div>
        </aside>

        <div className="lg:col-span-7 lg:col-start-6">
          <h2 className="font-display text-4xl text-espresso">Scrivici</h2>
          <div className="mt-10">
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
