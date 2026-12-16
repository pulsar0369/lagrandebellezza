import { FreshaBookingButton } from "@/components/booking/fresha-booking-button";
import { Reveal } from "@/components/ui/reveal";
import type { SiteSettings } from "@/lib/data/public";

export function BookingCta({ settings, bookingUrl, source = "final-cta" }: { settings: SiteSettings; bookingUrl: string | null; source?: string }) {
  const r = settings.resolved;
  return (
    <section aria-labelledby={`${source}-title`} className="on-dark grain relative overflow-hidden bg-mocha text-ivory">
      <div aria-hidden="true" className="absolute -right-[10%] top-1/2 h-[120%] w-[55%] -translate-y-1/2 rounded-full border border-ivory/10" />
      <div className="container-editorial relative z-[2] py-28 text-center sm:py-36 lg:py-44">
        <Reveal>
          <p className="eyebrow text-ivory/75">Prenotazioni online</p>
          <h2 id={`${source}-title`} className="mx-auto mt-7 max-w-4xl text-display-lg text-ivory">
            {r.bookingCtaTitle}
          </h2>
          <p className="mx-auto mt-7 max-w-xl text-lg leading-relaxed text-ivory/80">{r.bookingCtaText}</p>
          <div className="mt-12 flex justify-center">
            <FreshaBookingButton href={bookingUrl} label="Prenota la tua esperienza" source={source} variant="light" size="lg" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
