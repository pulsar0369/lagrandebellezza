import type { MetadataRoute } from "next";
import { getBlogPosts, getServices } from "@/lib/data/public";
import { absoluteUrl } from "@/lib/seo/metadata";
import { LEGAL_TEXTS_APPROVED } from "@/config/legal";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, posts] = await Promise.all([getServices(), getBlogPosts("it")]);
  const pages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/services"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/transformations"), changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/about"), changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/team"), changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/journal"), changeFrequency: "weekly", priority: 0.6 },
    { url: absoluteUrl("/contact"), changeFrequency: "monthly", priority: 0.8 },
    ...(LEGAL_TEXTS_APPROVED
      ? (["/privacy", "/cookies", "/legal"] as const).map((p) => ({ url: absoluteUrl(p), changeFrequency: "yearly" as const, priority: 0.2 }))
      : []),
  ];
  return [
    ...pages,
    ...services.map((s) => ({ url: absoluteUrl(`/services/${s.slug}`), lastModified: s.updated_at, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...posts.map((p) => ({ url: absoluteUrl(`/journal/${p.slug}`), lastModified: p.updated_at, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
