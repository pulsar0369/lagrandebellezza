import type { ReactNode } from "react";
import { getCopyrightYear, getSiteSettings } from "@/lib/data/public";
import { resolveFreshaUrl } from "@/lib/booking/fresha";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { MobileBookingBar } from "./mobile-booking-bar";
import { CursorFollower, ScrollProgress } from "@/components/motion";

export async function SiteChrome({ children, overlayHeader = false }: { children: ReactNode; overlayHeader?: boolean }) {
  const [settings, year] = await Promise.all([getSiteSettings(), getCopyrightYear()]);
  const bookingUrl = resolveFreshaUrl({ settingsUrl: settings.fresha_booking_url });
  return (
    <>
      <ScrollProgress />
      <CursorFollower />
      <SiteHeader
        bookingUrl={bookingUrl}
        logoPath={settings.logo_path}
        logoAlt={settings.logo_alt}
        instagramUrl={settings.instagram_url}
        phone={settings.phone}
        overlay={overlayHeader}
      />
      <main id="contenuto" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter settings={settings} bookingUrl={bookingUrl} year={year} />
      <MobileBookingBar bookingUrl={bookingUrl} />
    </>
  );
}
