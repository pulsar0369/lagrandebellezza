import Link from "next/link";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo/json-ld";

export function Breadcrumbs({ items }: { items: Array<{ name: string; path: string }> }) {
  const all = [{ name: "Home", path: "/" }, ...items];
  return (
    <>
      <nav aria-label="Percorso" className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-muted-strong">
        <ol className="flex flex-wrap items-center gap-2">
          {all.map((item, i) => (
            <li key={item.path} className="flex items-center gap-2">
              {i > 0 ? <span aria-hidden="true" className="text-champagne">/</span> : null}
              {i === all.length - 1 ? (
                <span aria-current="page" className="text-espresso">
                  {item.name}
                </span>
              ) : (
                <Link href={item.path} className="link-draw hover:text-espresso">
                  {item.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(all)} />
    </>
  );
}

export function PageIntro({
  breadcrumbs,
  eyebrow,
  title,
  intro,
}: {
  breadcrumbs: Array<{ name: string; path: string }>;
  eyebrow: string;
  title: string;
  intro?: string | null;
}) {
  return (
    <section className="container-editorial pb-14 pt-32 sm:pt-40 lg:pb-20">
      <Breadcrumbs items={breadcrumbs} />
      <p className="eyebrow mt-12 text-mocha">{eyebrow}</p>
      <h1 className="mt-5 max-w-5xl text-display-lg text-espresso">{title}</h1>
      {intro ? <p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted-strong">{intro}</p> : null}
    </section>
  );
}
