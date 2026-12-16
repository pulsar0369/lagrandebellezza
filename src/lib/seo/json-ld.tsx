import type { SiteSettings } from "@/lib/data/public";
import { formatOpeningHours } from "@/lib/format";
import { publicImageUrl } from "@/lib/storage";
import { absoluteUrl } from "./metadata";

/** Serialises JSON-LD safely (escapes "<" to prevent breaking out of the script tag). */
export function JsonLd({ data }: { data: Record<string, unknown> | Array<Record<string, unknown>> }) {
  return (
    <script
      type="application/ld+json"
      // JSON is escaped below ("<" → \u003c); no user HTML is injected.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/**
 * HairSalon structured data built ONLY from owner-confirmed settings.
 * No ratings or reviews are ever emitted. Missing facts are simply omitted.
 */
export function hairSalonJsonLd(settings: SiteSettings, bookingUrl: string | null): Record<string, unknown> {
  const hours = formatOpeningHours(settings.openingHours);
  const sameAs = [settings.instagram_url, settings.facebook_url, settings.tiktok_url].filter(Boolean);
  const image = publicImageUrl(settings.hero_image_path) ?? publicImageUrl(settings.logo_path);
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    "@id": absoluteUrl("/#salon"),
    name: settings.salon_name,
    url: absoluteUrl("/"),
    description: settings.resolved.seoDescription,
  };
  if (image) data.image = image;
  if (publicImageUrl(settings.logo_path)) data.logo = publicImageUrl(settings.logo_path);
  if (settings.phone) data.telephone = settings.phone;
  if (settings.email) data.email = settings.email;
  if (settings.address_line) {
    data.address = {
      "@type": "PostalAddress",
      streetAddress: settings.address_line,
      ...(settings.postal_code ? { postalCode: settings.postal_code } : {}),
      ...(settings.city ? { addressLocality: settings.city } : {}),
      ...(settings.province ? { addressRegion: settings.province } : {}),
      addressCountry: settings.country_code,
    };
  }
  if (settings.latitude !== null && settings.longitude !== null) {
    data.geo = { "@type": "GeoCoordinates", latitude: settings.latitude, longitude: settings.longitude };
  }
  if (settings.google_maps_url) data.hasMap = settings.google_maps_url;
  if (sameAs.length) data.sameAs = sameAs;
  const spec = hours
    .filter((h) => !h.closed)
    .flatMap((h) => h.slots.map(([opens, closes]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: `https://schema.org/${h.schemaDay}`, opens, closes })));
  if (spec.length) data.openingHoursSpecification = spec;
  if (bookingUrl) {
    data.potentialAction = {
      "@type": "ReserveAction",
      target: { "@type": "EntryPoint", urlTemplate: bookingUrl, actionPlatform: ["https://schema.org/DesktopWebPlatform", "https://schema.org/MobileWebPlatform"] },
    };
  }
  return data;
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: absoluteUrl(item.path) })),
  };
}
