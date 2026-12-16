import Link from "next/link";
import { ImageFrame } from "@/components/ui/image-frame";
import { FreshaBookingButton } from "@/components/booking/fresha-booking-button";
import { buttonStyles } from "@/components/ui/button-styles";
import type { SiteSettings } from "@/lib/data/public";

/** Splits a headline so its final words set in italic on their own line. */
function EditorialTitle({ title }: { title: string }) {
  const words = title.trim().split(/\s+/);
  if (words.length < 3) return <>{title}</>;
  const tail = words.slice(-2).join(" ");
  const head = words.slice(0, -2).join(" ");
  return (
    <>
      <span className="block">{head}</span>{" "}
      <span className="block pl-[8%] font-light italic text-champagne-light sm:pl-[18%]">{tail}</span>
    </>
  );
}

export function Hero({ settings, bookingUrl }: { settings: SiteSettings; bookingUrl: string | null }) {
  const r = settings.resolved;
  const hasImage = Boolean(settings.hero_image_path);

  return (
    <section aria-labelledby="hero-title" className="on-dark relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-espresso text-ivory">
      {hasImage ? (
        <>
          <ImageFrame
            src={settings.hero_image_path}
            alt={settings.hero_image_alt ?? ""}
            sizes="100vw"
            priority
            className="absolute inset-0 -z-20"
            imageClassName="animate-slow-zoom"
          />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(48,37,31,0.55)_0%,rgba(48,37,31,0.15)_38%,rgba(48,37,31,0.78)_100%)]" />
        </>
      ) : (
        <div aria-hidden="true" className="grain absolute inset-0 -z-10">
          {/* Editorial composition used until the owner uploads a hero photograph */}
          <div className="absolute right-[6%] top-[14%] hidden h-[68%] w-[30%] lg:block">
            <ImageFrame
              src={null}
              alt=""
              tone="espresso"
              sizes="30vw"
              placeholderLabel="Foto hero in arrivo"
              className="h-full w-full rounded-t-[999px] border border-ivory/15"
            />
          </div>
          <div className="absolute -left-[8%] bottom-[-18%] h-[60vmin] w-[60vmin] rounded-full border border-champagne/15" />
          <div className="absolute -left-[2%] bottom-[-10%] h-[40vmin] w-[40vmin] rounded-full border border-champagne/10" />
        </div>
      )}

      <div className="container-editorial relative flex flex-1 flex-col justify-end pb-24 pt-36 sm:pb-28 lg:justify-center lg:pb-20">
        <p className="eyebrow animate-fade-up text-champagne-light [animation-delay:150ms]">{r.heroEyebrow}</p>
        <h1
          id="hero-title"
          className="mt-7 max-w-[13ch] animate-fade-up font-display text-display-xl font-normal text-ivory [animation-delay:300ms] lg:max-w-[11ch]"
        >
          <EditorialTitle title={r.heroTitle} />
        </h1>
        <div className="mt-10 grid animate-fade-up gap-8 [animation-delay:550ms] lg:mt-12 lg:max-w-2xl">
          <div>
            <p className="font-display text-2xl italic text-ivory sm:text-[1.7rem]">{r.heroSubtitle}</p>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-ivory/75">{r.heroText}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <FreshaBookingButton href={bookingUrl} label={r.heroPrimaryCta} source="hero" variant="light" size="lg" />
            <Link href="#manifesto" className={buttonStyles("outline-light", "lg")}>
              {r.heroSecondaryCta}
            </Link>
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
