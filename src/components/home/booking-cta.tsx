import { FreshaBookingButton } from "@/components/booking/fresha-booking-button";
import { Magnetic, Reveal, SplitText } from "@/components/motion";
import type { SiteSettings } from "@/lib/data/public";

export function BookingCta({ settings, bookingUrl, source = "final-cta" }: { settings: SiteSettings; bookingUrl: string | null; source?: string }) {
  const r = settings.resolved;
  return (
    <section aria-labelledby={`${source}-title`} className="on-dark grain relative isolate overflow-hidden bg-espresso text-ivory">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="aurora left-[5%] top-[-30%] h-[40vmax] w-[40vmax] bg-mocha/70" />
        <div className="aurora bottom-[-40%] right-[0%] h-[45vmax] w-[45vmax] bg-champagne/25 [animation-delay:-8s]" />
        <div className="absolute left-1/2 top-1/2 h-[140%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-ivory/10" />
        <div className="absolute left-1/2 top-1/2 h-[110%] w-[52%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-champagne/15" />
      </div>
      <div className="container-editorial relative z-[2] py-28 text-center sm:py-36 lg:py-44">
        <Reveal>
          <p className="eyebrow text-champagne-light">Prenotazioni online</p>
        </Reveal>
        <SplitText as="h2" id={`${source}-title`} text={r.bookingCtaTitle} className="mx-auto mt-7 block max-w-4xl text-display-lg text-ivory" />
        <Reveal delay={0.2}>
          <p className="mx-auto mt-7 max-w-xl text-lg leading-relaxed text-ivory/80">{r.bookingCtaText}</p>
          <div className="mt-12 flex justify-center">
            <Magnetic strength={0.4}>
              <FreshaBookingButton href={bookingUrl} label="Prenota la tua esperienza" source={source} variant="light" size="lg" />
            </Magnetic>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
