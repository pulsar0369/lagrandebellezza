import type { Metadata } from "next";
import { publicEnv } from "@/lib/env";
import { publicImageUrl } from "@/lib/storage";
import type { SiteSettings } from "@/lib/data/public";

export function absoluteUrl(path = "/"): string {
  return `${publicEnv.siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

export function buildMetadata(options: {
  settings: SiteSettings;
  title?: string;
  description?: string | null;
  path: string;
  image?: string | null;
  type?: "website" | "article";
  publishedTime?: string | null;
  noindex?: boolean;
}): Metadata {
  const { settings } = options;
  const title = options.title ? `${options.title} · ${settings.salon_name}` : settings.resolved.seoTitle;
  const description = options.description ?? settings.resolved.seoDescription;
  const image = publicImageUrl(options.image) ?? publicImageUrl(settings.og_image_path) ?? absoluteUrl("/opengraph-image");
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: options.path },
    robots: options.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: options.type ?? "website",
      locale: "it_IT",
      siteName: settings.salon_name,
      url: options.path,
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: settings.salon_name }],
      ...(options.publishedTime ? { publishedTime: options.publishedTime } : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
