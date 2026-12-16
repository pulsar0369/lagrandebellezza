/**
 * Cache Components requires generateStaticParams to return at least one entry.
 * When no content exists yet, a reserved sentinel slug is prerendered as a 404;
 * real slugs added later are rendered on demand and then cached.
 */
export const EMPTY_SENTINEL = "_";

export function atLeastOne(slugs: string[]): Array<{ slug: string }> {
  return (slugs.length ? slugs : [EMPTY_SENTINEL]).map((slug) => ({ slug }));
}
