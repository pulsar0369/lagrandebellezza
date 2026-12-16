import { Ear, Gem, Leaf } from "lucide-react";
import { ImageFrame } from "@/components/ui/image-frame";
import { Paragraphs } from "@/components/ui/markdown";
import { Parallax, Reveal, RevealImage, SplitText, Tilt } from "@/components/motion";
import type { SiteSettings } from "@/lib/data/public";

const principles = [
  { title: "Ascolto", text: "Il primo strumento è la conversazione: capire chi sei, come vivi, cosa desideri.", Icon: Ear },
  { title: "Precisione", text: "Tecnica, misura e attenzione al dettaglio in ogni passaggio.", Icon: Gem },
  { title: "Cura", text: "Il rispetto per la salute del capello guida ogni scelta di colore e trattamento.", Icon: Leaf },
];

export function Philosophy({ settings }: { settings: SiteSettings }) {
  const r = settings.resolved;
  return (
    <section aria-labelledby="philosophy-title" className="relative overflow-hidden bg-sand/60 py-24 sm:py-32 lg:py-40">
      <div aria-hidden="true" className="aurora -right-[10%] top-[20%] -z-0 h-[30vmax] w-[30vmax] bg-champagne-light/30" />
      <div className="container-editorial relative grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <Parallax distance={50}>
            <RevealImage>
              <ImageFrame
                src={settings.philosophy_image_path}
                alt={settings.philosophy_image_alt}
                sizes="(min-width: 1024px) 38vw, 100vw"
                tone="ivory"
                className="aspect-[3/4] w-full rounded-t-[999px]"
                placeholderLabel="Foto del salone in arrivo"
              />
            </RevealImage>
          </Parallax>
        </div>
        <div className="lg:col-span-7 lg:pl-6">
          <Reveal>
            <p className="flex items-center gap-4">
              <span className="section-index">04</span>
              <span className="eyebrow text-mocha">Filosofia</span>
            </p>
          </Reveal>
          <SplitText as="h2" id="philosophy-title" text={r.philosophyTitle} className="mt-6 block text-display-md text-espresso" />
          <Reveal delay={0.15}>
            <Paragraphs text={r.philosophyBody} className="prose-editorial mt-8 max-w-xl" />
          </Reveal>
          <dl className="mt-14 grid gap-5 sm:grid-cols-3">
            {principles.map(({ title, text, Icon }, i) => (
              <Reveal key={title} delay={0.12 * i}>
                <Tilt className="h-full overflow-hidden rounded-2xl border border-espresso/10 bg-ivory/70 p-6 shadow-[0_20px_60px_-30px_rgba(48,37,31,0.35)] backdrop-blur-sm">
                  <span aria-hidden="true" className="flex size-11 items-center justify-center rounded-full bg-espresso text-champagne-light">
                    <Icon className="size-5" strokeWidth={1.4} />
                  </span>
                  <dt className="mt-5 font-display text-2xl italic text-espresso">{title}</dt>
                  <dd className="mt-3 text-sm leading-relaxed text-muted-strong">{text}</dd>
                </Tilt>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
