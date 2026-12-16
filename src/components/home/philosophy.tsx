import { ImageFrame } from "@/components/ui/image-frame";
import { Reveal, RevealImage } from "@/components/ui/reveal";
import { Paragraphs } from "@/components/ui/markdown";
import type { SiteSettings } from "@/lib/data/public";

const principles = [
  { title: "Ascolto", text: "Il primo strumento è la conversazione: capire chi sei, come vivi, cosa desideri." },
  { title: "Precisione", text: "Tecnica, misura e attenzione al dettaglio in ogni passaggio." },
  { title: "Cura", text: "Il rispetto per la salute del capello guida ogni scelta di colore e trattamento." },
];

export function Philosophy({ settings }: { settings: SiteSettings }) {
  const r = settings.resolved;
  return (
    <section aria-labelledby="philosophy-title" className="bg-sand/60 py-24 sm:py-32 lg:py-40">
      <div className="container-editorial grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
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
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <Reveal>
            <p className="flex items-center gap-4">
              <span className="section-index">04</span>
              <span className="eyebrow text-mocha">Filosofia</span>
            </p>
            <h2 id="philosophy-title" className="mt-6 text-display-md text-espresso">
              {r.philosophyTitle}
            </h2>
            <Paragraphs text={r.philosophyBody} className="prose-editorial mt-8 max-w-xl" />
          </Reveal>
          <dl className="mt-14 grid gap-8 border-t border-espresso/15 pt-10 sm:grid-cols-3">
            {principles.map((p, i) => (
              <Reveal key={p.title} delay={0.1 * i}>
                <dt className="font-display text-2xl italic text-espresso">{p.title}</dt>
                <dd className="mt-3 text-sm leading-relaxed text-muted-strong">{p.text}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
