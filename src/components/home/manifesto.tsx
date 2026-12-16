import { ImageFrame } from "@/components/ui/image-frame";
import { Reveal, RevealImage } from "@/components/ui/reveal";
import { Paragraphs } from "@/components/ui/markdown";
import type { SiteSettings } from "@/lib/data/public";

export function Manifesto({ settings }: { settings: SiteSettings }) {
  const r = settings.resolved;
  return (
    <section id="manifesto" aria-labelledby="manifesto-title" className="scroll-mt-20 py-24 sm:py-32 lg:py-44">
      <div className="container-editorial grid items-start gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5 lg:pt-10">
          <Reveal>
            <p className="flex items-center gap-4">
              <span className="section-index">01</span>
              <span className="eyebrow text-mocha">Manifesto</span>
            </p>
            <h2 id="manifesto-title" className="mt-6 text-display-md text-espresso">
              {r.manifestoTitle}
            </h2>
          </Reveal>
          <Reveal delay={0.15}>
            <Paragraphs text={r.manifestoBody} className="prose-editorial mt-10 max-w-md space-y-5" />
          </Reveal>
        </div>
        <div className="relative lg:col-span-6 lg:col-start-7">
          <RevealImage>
            <ImageFrame
              src={settings.manifesto_image_path}
              alt={settings.manifesto_image_alt}
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="aspect-[4/5] w-full"
              placeholderLabel="Ritratto editoriale in arrivo"
            />
          </RevealImage>
          <p aria-hidden="true" className="pointer-events-none absolute -bottom-8 -right-2 select-none font-display text-[clamp(4rem,10vw,9rem)] italic leading-none text-sand sm:-right-8">
            Bellezza
          </p>
        </div>
      </div>
    </section>
  );
}
