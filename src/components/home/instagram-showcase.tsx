import { ImageFrame } from "@/components/ui/image-frame";
import type { InstagramPost } from "@/lib/data/public";

/**
 * Manually curated Instagram images (uploaded in the admin, each optionally
 * linking to its post). No scraping and no API dependency. A future official
 * integration only needs to supply the same InstagramPost shape.
 */
export function InstagramShowcase({ posts, profileUrl }: { posts: InstagramPost[]; profileUrl: string | null }) {
  const handle = profileUrl?.match(/instagram\.com\/([^/?#]+)/i)?.[1];
  return (
    <section aria-labelledby="instagram-title" className="py-24 sm:py-32">
      <div className="container-editorial">
        <div className="flex flex-col items-center text-center">
          <p className="eyebrow text-mocha">Instagram</p>
          <h2 id="instagram-title" className="mt-5 text-display-sm text-espresso">
            {handle ? `@${handle}` : "Dal nostro diario"}
          </h2>
        </div>
        {posts.length ? (
          <ul className="mt-12 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
            {posts.slice(0, 6).map((post) => {
              const image = (
                <ImageFrame
                  src={post.image_path}
                  alt={post.image_alt}
                  sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw"
                  className="aspect-square"
                  imageClassName="transition-transform duration-[1.2s] ease-[var(--ease-editorial)] group-hover:scale-105"
                  quality={70}
                />
              );
              return (
                <li key={post.id}>
                  {post.permalink ? (
                    <a href={post.permalink} target="_blank" rel="noopener noreferrer" className="group block" aria-label={`Apri su Instagram: ${post.image_alt}`}>
                      {image}
                    </a>
                  ) : (
                    <div className="group">{image}</div>
                  )}
                </li>
              );
            })}
          </ul>
        ) : null}
        {profileUrl ? (
          <p className="mt-10 text-center">
            <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="link-draw eyebrow text-espresso">
              Seguici su Instagram
            </a>
          </p>
        ) : null}
      </div>
    </section>
  );
}
