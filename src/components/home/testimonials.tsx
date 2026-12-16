import { Reveal } from "@/components/ui/reveal";
import type { Testimonial } from "@/lib/data/public";

const SOURCE_LABEL: Record<Testimonial["source"], string> = {
  google: "Google",
  fresha: "Fresha",
  instagram: "Instagram",
  in_salon: "In salone",
  other: "",
};

/** Only genuine reviews approved in the admin are rendered. Never fabricated. */
export function Testimonials({ items }: { items: Testimonial[] }) {
  const [lead, ...others] = items;
  return (
    <section aria-labelledby="testimonials-title" className="bg-ivory-deep py-24 sm:py-32 lg:py-40">
      <div className="container-editorial">
        <p className="flex items-center gap-4">
          <span className="section-index">06</span>
          <span className="eyebrow text-mocha">Dicono di noi</span>
        </p>
        <h2 id="testimonials-title" className="sr-only">
          Recensioni delle clienti
        </h2>
        <Reveal>
          <figure className="mt-10 max-w-5xl">
            <blockquote className="font-display text-[clamp(1.8rem,1.2rem+2.4vw,3.4rem)] leading-[1.18] text-espresso">
              <span aria-hidden="true" className="text-champagne">
                “
              </span>
              {lead.body}
              <span aria-hidden="true" className="text-champagne">
                ”
              </span>
            </blockquote>
            <figcaption className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <span className="font-semibold text-espresso">{lead.display_name}</span>
              {lead.rating ? <span aria-label={`Valutazione ${lead.rating} su 5`} className="tracking-[0.2em] text-mocha">{"★".repeat(lead.rating)}</span> : null}
              {SOURCE_LABEL[lead.source] ? (
                lead.source_url ? (
                  <a href={lead.source_url} target="_blank" rel="noopener noreferrer" className="text-muted-strong underline underline-offset-4">
                    {SOURCE_LABEL[lead.source]}
                  </a>
                ) : (
                  <span className="text-muted-strong">{SOURCE_LABEL[lead.source]}</span>
                )
              ) : null}
            </figcaption>
          </figure>
        </Reveal>
        {others.length ? (
          <ul className="mt-20 grid gap-10 border-t border-espresso/15 pt-12 md:grid-cols-2 lg:grid-cols-3">
            {others.slice(0, 3).map((t, i) => (
              <Reveal as="li" key={t.id} delay={0.1 * i}>
                <figure>
                  <blockquote className="text-base leading-relaxed text-espresso-soft">“{t.body}”</blockquote>
                  <figcaption className="mt-5 text-sm">
                    <span className="font-semibold text-espresso">{t.display_name}</span>
                    {SOURCE_LABEL[t.source] ? <span className="text-muted-strong"> · {SOURCE_LABEL[t.source]}</span> : null}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
