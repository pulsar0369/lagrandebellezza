import Link from "next/link";
import { mainNavigation } from "@/config/site";
import type { SiteSettings } from "@/lib/data/public";
import { directionsUrl, formatOpeningHours, fullAddress, telHref } from "@/lib/format";
import { Wordmark } from "./wordmark";
import { FreshaBookingButton } from "@/components/booking/fresha-booking-button";
import { CookiePreferencesButton } from "@/components/consent/cookie-banner";

export function SiteFooter({ settings, bookingUrl, year }: { settings: SiteSettings; bookingUrl: string | null; year: number }) {
  const address = fullAddress(settings);
  const directions = directionsUrl(settings);
  const hours = formatOpeningHours(settings.openingHours);

  return (
    <footer className="on-dark grain bg-espresso text-ivory/80">
      <div className="container-editorial relative z-[2] pb-28 pt-20 sm:pb-12 lg:pt-28">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/" aria-label="Home">
              <Wordmark logoPath={settings.logo_path} logoAlt={settings.logo_alt} tone="light" />
            </Link>
            <p className="mt-6 max-w-xs font-display text-2xl leading-snug text-ivory">
              {settings.footer_note ?? "Bellezza italiana, su misura per te."}
            </p>
            <div className="mt-8">
              <FreshaBookingButton href={bookingUrl} label="Prenota online" source="footer" variant="light" />
            </div>
          </div>

          <div className="grid gap-10 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h2 className="eyebrow text-champagne-light">Il salone</h2>
              <address className="mt-5 space-y-2 text-sm not-italic leading-relaxed">
                {address ? <p>{address}</p> : <p className="text-ivory/60">Indirizzo in aggiornamento</p>}
                {directions ? (
                  <p>
                    <a href={directions} target="_blank" rel="noopener noreferrer" className="link-draw text-ivory">
                      Indicazioni stradali
                    </a>
                  </p>
                ) : null}
                {settings.phone ? (
                  <p>
                    <a href={telHref(settings.phone)} className="link-draw">
                      {settings.phone}
                    </a>
                  </p>
                ) : null}
                {settings.email ? (
                  <p>
                    <a href={`mailto:${settings.email}`} className="link-draw">
                      {settings.email}
                    </a>
                  </p>
                ) : null}
                {settings.instagram_url ? (
                  <p>
                    <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="link-draw">
                      Instagram
                    </a>
                  </p>
                ) : null}
              </address>
            </div>

            <div>
              <h2 className="eyebrow text-champagne-light">Orari</h2>
              {hours.length ? (
                <dl className="mt-5 space-y-1.5 text-sm">
                  {hours.map((h) => (
                    <div key={h.key} className="flex justify-between gap-4">
                      <dt>{h.label}</dt>
                      <dd className={h.closed ? "text-ivory/55" : "text-ivory"}>{h.text}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-5 text-sm text-ivory/60">Orari in aggiornamento. Consulta la disponibilità su Fresha.</p>
              )}
            </div>

            <nav aria-label="Footer">
              <h2 className="eyebrow text-champagne-light">Esplora</h2>
              <ul className="mt-5 space-y-2 text-sm">
                {mainNavigation.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="link-draw">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <div className="mt-20 flex flex-col gap-6 border-t border-ivory/15 pt-8 text-xs text-ivory/60 lg:flex-row lg:items-center lg:justify-between">
          <p>
            © {year} {settings.legal_company_name ?? settings.salon_name}
            {settings.legal_vat_number ? ` · P.IVA ${settings.legal_vat_number}` : ""}
            {settings.legal_rea ? ` · REA ${settings.legal_rea}` : ""}
            {settings.legal_address ? ` · ${settings.legal_address}` : ""}
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <Link href="/privacy" className="link-draw">
                Privacy policy
              </Link>
            </li>
            <li>
              <Link href="/cookies" className="link-draw">
                Cookie policy
              </Link>
            </li>
            <li>
              <CookiePreferencesButton className="link-draw" />
            </li>
            <li>
              <Link href="/legal" className="link-draw">
                Note legali
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
