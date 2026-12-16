import type { Metadata } from "next";
import Link from "next/link";
import { getBlogPosts, getSiteSettings } from "@/lib/data/public";
import { buildMetadata } from "@/lib/seo/metadata";
import { formatDateIt } from "@/lib/format";
import { PageIntro } from "@/components/layout/breadcrumbs";
import { ImageFrame } from "@/components/ui/image-frame";
import { Reveal } from "@/components/ui/reveal";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildMetadata({ settings, title: "Journal", description: "Consigli di cura dei capelli, colore e tendenze dal nostro salone ad Arese.", path: "/journal" });
}

export default async function JournalPage() {
  const posts = await getBlogPosts("it");
  const [lead, ...rest] = posts;
  return (
    <>
      <PageIntro breadcrumbs={[{ name: "Journal", path: "/journal" }]} eyebrow="Journal" title="Note sulla bellezza." intro="Cura dei capelli, colore e ispirazioni, raccontati da chi lavora in salone ogni giorno." />
      <section className="container-editorial pb-24 sm:pb-32">
        {!lead ? (
          <p className="max-w-xl border-t border-espresso/15 pt-12 text-lg text-muted-strong">I primi articoli sono in preparazione.</p>
        ) : (
          <>
            <article className="group grid gap-10 border-t border-espresso/15 pt-12 lg:grid-cols-12">
              <Link href={`/journal/${lead.slug}`} className="block lg:col-span-7" tabIndex={-1} aria-hidden="true">
                <ImageFrame src={lead.cover_image_path} alt={lead.cover_image_alt} sizes="(min-width: 1024px) 55vw, 100vw" priority className="aspect-[16/10]" imageClassName="transition-transform duration-[1.2s] group-hover:scale-[1.03]" />
              </Link>
              <div className="lg:col-span-5 lg:pt-6">
                <p className="eyebrow text-mocha">
                  {lead.category?.name ? `${lead.category.name} · ` : ""}
                  <time dateTime={lead.published_at ?? undefined}>{formatDateIt(lead.published_at)}</time>
                </p>
                <h2 className="mt-5 text-display-md text-espresso">
                  <Link href={`/journal/${lead.slug}`} className="link-draw">
                    {lead.title}
                  </Link>
                </h2>
                {lead.excerpt ? <p className="mt-6 text-lg leading-relaxed text-muted-strong">{lead.excerpt}</p> : null}
              </div>
            </article>
            {rest.length ? (
              <ul className="mt-20 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((p, i) => (
                  <Reveal as="li" key={p.id} delay={0.06 * (i % 3)}>
                    <article className="group">
                      <Link href={`/journal/${p.slug}`} className="block" tabIndex={-1} aria-hidden="true">
                        <ImageFrame src={p.cover_image_path} alt={p.cover_image_alt} sizes="(min-width: 1024px) 30vw, 50vw" className="aspect-[4/3]" imageClassName="transition-transform duration-[1.2s] group-hover:scale-[1.04]" />
                      </Link>
                      <p className="eyebrow mt-5 text-[0.62rem] text-mocha">
                        <time dateTime={p.published_at ?? undefined}>{formatDateIt(p.published_at)}</time>
                      </p>
                      <h3 className="mt-3 font-display text-3xl leading-tight text-espresso">
                        <Link href={`/journal/${p.slug}`} className="link-draw">
                          {p.title}
                        </Link>
                      </h3>
                      {p.excerpt ? <p className="mt-3 leading-relaxed text-muted-strong">{p.excerpt}</p> : null}
                    </article>
                  </Reveal>
                ))}
              </ul>
            ) : null}
          </>
        )}
      </section>
    </>
  );
}
