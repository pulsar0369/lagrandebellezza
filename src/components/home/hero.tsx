import Link from "next/link";
import { ImageFrame } from "@/components/ui/image-frame";
import { FreshaBookingButton } from "@/components/booking/fresha-booking-button";
import { buttonStyles } from "@/components/ui/button-styles";
import { Magnetic, Silk, SplitText } from "@/components/motion";
import type { SiteSettings } from "@/lib/data/public";

/** Splits a headline so its final words set in italic on their own line. */
function splitTitle(title: string) {
  const words = title.trim().split(/\s+/);
  if (words.length < 3) return { head: title, tail: null };
  return { head: words.slice(0, -2).join(" "), tail: words.slice(-2).join(" ") };
}

export function Hero({ settings, bookingUrl }: { settings: SiteSettings; bookingUrl: string | null }) {
  const r = settings.resolved;
  const hasImage = Boolean(settings.hero_image_path);
  const { head, tail } = splitTitle(r.heroTitle);

  return (
    <section aria-labelledby="hero-title" className="on-dark relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-espresso text-ivory">
      {/* Ambient light — slow drifting glows behind everything */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-30 overflow-hidden">
        <div className="aurora -left-[10%] top-[10%] h-[45vmax] w-[45vmax] bg-mocha/50" />
        <div className="aurora right-[-15%] top-[-10%] h-[40vmax] w-[40vmax] bg-champagne/25 [animation-delay:-6s]" />
        <div className="aurora bottom-[-20%] left-[30%] h-[35vmax] w-[35vmax] bg-champagne-deep/40 [animation-delay:-12s]" />
      </div>

      <div aria-hidden="true" className="grain absolute inset-0 -z-10">
        {/* The arch: the hero photo (if uploaded) under animated silk strands */}
        <div className="absolute right-[5%] top-[13%] hidden h-[72%] w-[32%] overflow-hidden rounded-t-[999px] border border-champagne/25 bg-espresso-soft/40 shadow-[0_0_80px_-20px_rgba(201,179,147,0.45),inset_0_0_60px_rgba(0,0,0,0.35)] lg:block">
          {hasImage ? (
            <>
              <ImageFrame
                src={settings.hero_image_path}
                alt=""
                sizes="32vw"
                priority
                className="absolute inset-0"
                imageClassName="animate-slow-zoom"
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(48,37,31,0.15)_0%,rgba(48,37,31,0.55)_100%)]" />
            </>
          ) : null}
          <Silk media="(min-width: 1024px)" className={hasImage ? "absolute inset-0 opacity-50" : "absolute inset-0"} />
        </div>
        {/* Inner and outer outline that echo the arch */}
        <div className="absolute right-[calc(5%-14px)] top-[calc(13%-14px)] hidden h-[calc(72%+28px)] w-[calc(32%+28px)] rounded-t-[999px] border border-champagne/10 lg:block" />
        {hasImage ? (
          <>
            <ImageFrame src={settings.hero_image_path} alt="" sizes="100vw" priority className="absolute inset-0 lg:hidden" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(48,37,31,0.6)_0%,rgba(48,37,31,0.85)_100%)] lg:hidden" />
          </>
        ) : null}
        <Silk media="(max-width: 1023.98px)" className="absolute inset-0 opacity-30 lg:hidden" />
        <div className="absolute -left-[8%] bottom-[-18%] h-[60vmin] w-[60vmin] rounded-full border border-champagne/15" />
        <div className="absolute -left-[2%] bottom-[-10%] h-[40vmin] w-[40vmin] rounded-full border border-champagne/10" />
      </div>

      <div className="container-editorial relative flex flex-1 flex-col justify-end pb-24 pt-36 sm:pb-28 lg:justify-center lg:pb-20">
        <p className="eyebrow flex animate-fade-up items-center gap-4 text-champagne-light [animation-delay:150ms]">
          <span aria-hidden="true" className="inline-block h-px w-10 bg-champagne-light/60" />
          {r.heroEyebrow}
        </p>
        <h1 id="hero-title" aria-label={r.heroTitle} className="mt-7 max-w-[13ch] font-display text-display-xl font-normal text-ivory lg:max-w-[11ch]">
          <SplitText text={head} trigger="mount" delay={0.25} className="block" />
          {tail ? (
            <SplitText
              text={tail}
              trigger="mount"
              delay={0.5}
              className="block pl-[8%] sm:pl-[18%]"
              wordClassName="font-light italic text-gradient-gold pr-[0.06em]"
            />
          ) : null}
        </h1>
        <div className="mt-10 grid animate-fade-up gap-8 [animation-delay:900ms] lg:mt-12 lg:max-w-2xl">
          <div>
            <p className="font-display text-2xl italic text-ivory sm:text-[1.7rem]">{r.heroSubtitle}</p>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-ivory/75">{r.heroText}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Magnetic>
              <FreshaBookingButton href={bookingUrl} label={r.heroPrimaryCta} source="hero" variant="light" size="lg" className="w-full sm:w-auto" />
            </Magnetic>
            <Magnetic>
              <Link href="#manifesto" className={buttonStyles("outline-light", "lg", "w-full sm:w-auto")}>
                {r.heroSecondaryCta}
              </Link>
            </Magnetic>
          </div>
        </div>
      </div>

      <div className="container-editorial pointer-events-none absolute inset-x-0 bottom-0 hidden items-end justify-between pb-8 sm:flex">
        <div className="flex items-center gap-4 text-ivory/70">
          <span className="relative block h-12 w-px overflow-hidden bg-ivory/20">
            <span className="animate-scroll-cue absolute inset-0 bg-ivory" />
          </span>
          <span className="eyebrow text-[0.6rem]">Scorri</span>
        </div>
        <p className="eyebrow text-[0.6rem] text-ivory/70">Arese — Milano</p>
      </div>
    </section>
  );
}
