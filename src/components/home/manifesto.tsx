import { ImageFrame } from "@/components/ui/image-frame";
import { Parallax, Reveal, RevealImage, ScrollHighlight, SplitText } from "@/components/motion";
import type { SiteSettings } from "@/lib/data/public";

export function Manifesto({ settings }: { settings: SiteSettings }) {
  const r = settings.resolved;
  const [lead, ...rest] = r.manifestoBody.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  return (
    <section id="manifesto" aria-labelledby="manifesto-title" className="relative scroll-mt-20 overflow-hidden py-24 sm:py-32 lg:py-44">
      <div className="container-editorial grid items-start gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6 lg:pt-10">
          <Reveal>
            <p className="flex items-center gap-4">
              <span className="section-index">01</span>
              <span className="eyebrow text-mocha">Manifesto</span>
            </p>
          </Reveal>
          <SplitText as="h2" id="manifesto-title" text={r.manifestoTitle} className="mt-6 block text-display-md text-espresso" />
          {lead ? <ScrollHighlight text={lead} className="mt-10 max-w-xl font-display text-[clamp(1.45rem,1.1rem+1vw,2rem)] leading-snug text-espresso" /> : null}
          {rest.length ? (
            <Reveal delay={0.1}>
              <div className="prose-editorial mt-8 max-w-md space-y-5">
                {rest.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </Reveal>
          ) : null}
        </div>
        <div className="relative lg:col-span-5 lg:col-start-8">
          <Parallax distance={60}>
            <RevealImage>
              <ImageFrame
                src={settings.manifesto_image_path}
                alt={settings.manifesto_image_alt}
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="aspect-[4/5] w-full rounded-t-[999px]"
                placeholderLabel="Ritratto editoriale in arrivo"
              />
            </RevealImage>
          </Parallax>
          <Parallax distance={-40} className="pointer-events-none absolute -bottom-10 -right-2 sm:-right-8">
            <p aria-hidden="true" className="select-none font-display text-[clamp(4rem,10vw,9rem)] italic leading-none text-sand">
              Bellezza
            </p>
          </Parallax>
        </div>
      </div>
    </section>
  );
}
