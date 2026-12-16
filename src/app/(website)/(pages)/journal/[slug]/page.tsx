import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBlogPostBySlug, getBlogPosts, getSiteSettings } from "@/lib/data/public";
import { absoluteUrl, buildMetadata } from "@/lib/seo/metadata";
import { JsonLd } from "@/lib/seo/json-ld";
import { formatDateIt, readingTimeMinutes } from "@/lib/format";
import { publicImageUrl } from "@/lib/storage";
import { atLeastOne } from "@/lib/static-params";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ImageFrame } from "@/components/ui/image-frame";
import { Markdown } from "@/components/ui/markdown";
import { resolveFreshaUrl } from "@/lib/booking/fresha";
import { BookingCta } from "@/components/home/booking-cta";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const posts = await getBlogPosts("it");
  return atLeastOne(posts.map((p) => p.slug));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [settings, post] = await Promise.all([getSiteSettings(), getBlogPostBySlug(slug)]);
  if (!post) return { title: "Articolo non trovato", robots: { index: false } };
  return buildMetadata({
    settings,
    title: post.seo_title ?? post.title,
    description: post.seo_description ?? post.excerpt,
    path: `/journal/${post.slug}`,
    image: post.cover_image_path,
    type: "article",
    publishedTime: post.published_at,
  });
}

export default async function JournalPostPage({ params }: Props) {
  const { slug } = await params;
  const [settings, post] = await Promise.all([getSiteSettings(), getBlogPostBySlug(slug)]);
  if (!post) notFound();
  const bookingUrl = resolveFreshaUrl({ settingsUrl: settings.fresha_booking_url });
  const image = publicImageUrl(post.cover_image_path);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          ...(post.excerpt ? { description: post.excerpt } : {}),
          ...(image ? { image } : {}),
          datePublished: post.published_at,
          dateModified: post.updated_at,
          inLanguage: post.locale,
          mainEntityOfPage: absoluteUrl(`/journal/${post.slug}`),
          ...(post.author_name ? { author: { "@type": "Person", name: post.author_name } } : { author: { "@type": "Organization", name: settings.salon_name } }),
          publisher: { "@type": "Organization", name: settings.salon_name, "@id": absoluteUrl("/#salon") },
        }}
      />
      <article>
        <header className="container-editorial pb-12 pt-32 sm:pt-40">
          <Breadcrumbs items={[{ name: "Journal", path: "/journal" }, { name: post.title, path: `/journal/${post.slug}` }]} />
          <div className="mx-auto mt-14 max-w-3xl text-center">
            <p className="eyebrow text-mocha">
              {post.category?.name ? `${post.category.name} · ` : ""}
              <time dateTime={post.published_at ?? undefined}>{formatDateIt(post.published_at)}</time> · {readingTimeMinutes(post.body)} min di lettura
            </p>
            <h1 className="mt-6 text-display-lg text-espresso">{post.title}</h1>
            {post.excerpt ? <p className="mt-8 font-display text-2xl italic leading-snug text-espresso-soft">{post.excerpt}</p> : null}
            {post.author_name ? <p className="mt-6 text-sm text-muted-strong">di {post.author_name}</p> : null}
          </div>
        </header>
        {post.cover_image_path ? (
          <div className="container-editorial">
            <ImageFrame src={post.cover_image_path} alt={post.cover_image_alt} sizes="100vw" priority className="aspect-[16/9] w-full" />
          </div>
        ) : null}
        <div className="container-editorial py-16 sm:py-24">
          <Markdown source={post.body} className="prose-editorial mx-auto max-w-2xl" />
          <p className="mx-auto mt-16 max-w-2xl border-t border-espresso/15 pt-8">
            <Link href="/journal" className="link-draw eyebrow text-espresso">
              ← Tutti gli articoli
            </Link>
          </p>
        </div>
      </article>
      <BookingCta settings={settings} bookingUrl={bookingUrl} source="journal-cta" />
    </>
  );
}
