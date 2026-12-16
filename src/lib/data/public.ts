import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { siteDefaults } from "@/config/site";
import type { Tables } from "@/types/database";
import { openingHoursSchema, type OpeningHours } from "@/lib/validation/schemas";
import { CONTENT_TAGS } from "@/lib/data/content-tags";

/**
 * Cached, anonymous reads of PUBLISHED content for the public website.
 * RLS guarantees only published rows are returned. Admin mutations call
 * revalidateTag/updateTag with the tags below so changes appear immediately.
 */
export { CONTENT_TAGS };

export type SiteSettingsRow = Tables<"site_settings">;
export type ServiceCategory = Tables<"service_categories">;
export type Service = Tables<"services"> & { category: Pick<ServiceCategory, "id" | "slug" | "name"> | null };
export type GalleryItem = Tables<"gallery_items"> & { category: Pick<ServiceCategory, "id" | "slug" | "name"> | null };
export type TeamMember = Tables<"team_members">;
export type Testimonial = Tables<"testimonials">;
export type BlogCategory = Tables<"blog_categories">;
export type BlogPost = Tables<"blog_posts"> & { category: Pick<BlogCategory, "id" | "slug" | "name"> | null };
export type InstagramPost = Tables<"instagram_posts">;
export type Promotion = Tables<"promotions">;

/** Settings with brand-copy defaults applied. Business facts stay null if unset. */
export type SiteSettings = SiteSettingsRow & {
  openingHours: OpeningHours | null;
  resolved: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    heroText: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    manifestoTitle: string;
    manifestoBody: string;
    philosophyTitle: string;
    philosophyBody: string;
    aboutTitle: string;
    aboutIntro: string;
    aboutBody: string;
    bookingCtaTitle: string;
    bookingCtaText: string;
    seoTitle: string;
    seoDescription: string;
  };
};

const EMPTY_SETTINGS: SiteSettingsRow = {
  id: 1,
  salon_name: siteDefaults.salonName,
  tagline: null,
  logo_path: null,
  logo_alt: null,
  address_line: null,
  postal_code: null,
  city: siteDefaults.locality,
  province: "MI",
  country_code: "IT",
  latitude: null,
  longitude: null,
  phone: null,
  whatsapp: null,
  email: null,
  opening_hours: null,
  fresha_booking_url: null,
  instagram_url: null,
  facebook_url: null,
  tiktok_url: null,
  google_maps_url: null,
  google_reviews_url: null,
  hero_eyebrow: null,
  hero_title: null,
  hero_subtitle: null,
  hero_text: null,
  hero_primary_cta: null,
  hero_secondary_cta: null,
  hero_image_path: null,
  hero_image_alt: null,
  manifesto_title: null,
  manifesto_body: null,
  manifesto_image_path: null,
  manifesto_image_alt: null,
  philosophy_title: null,
  philosophy_body: null,
  philosophy_image_path: null,
  philosophy_image_alt: null,
  about_title: null,
  about_intro: null,
  about_body: null,
  about_image_path: null,
  about_image_alt: null,
  booking_cta_title: null,
  booking_cta_text: null,
  seo_default_title: null,
  seo_default_description: null,
  og_image_path: null,
  footer_note: null,
  legal_company_name: null,
  legal_vat_number: null,
  legal_address: null,
  legal_rea: null,
  translations: {},
  updated_by: null,
  created_at: "",
  updated_at: "",
};

export function withDefaults(row: SiteSettingsRow): SiteSettings {
  const d = siteDefaults;
  const hours = openingHoursSchema.safeParse(row.opening_hours);
  return {
    ...row,
    openingHours: hours.success && hours.data.length > 0 ? hours.data : null,
    resolved: {
      heroEyebrow: row.hero_eyebrow ?? d.hero.eyebrow,
      heroTitle: row.hero_title ?? d.hero.title,
      heroSubtitle: row.hero_subtitle ?? d.hero.subtitle,
      heroText: row.hero_text ?? d.hero.text,
      heroPrimaryCta: row.hero_primary_cta ?? d.hero.primaryCta,
      heroSecondaryCta: row.hero_secondary_cta ?? d.hero.secondaryCta,
      manifestoTitle: row.manifesto_title ?? d.manifesto.title,
      manifestoBody: row.manifesto_body ?? d.manifesto.body,
      philosophyTitle: row.philosophy_title ?? d.philosophy.title,
      philosophyBody: row.philosophy_body ?? d.philosophy.body,
      aboutTitle: row.about_title ?? d.about.title,
      aboutIntro: row.about_intro ?? d.about.intro,
      aboutBody: row.about_body ?? d.about.body,
      bookingCtaTitle: row.booking_cta_title ?? d.bookingCta.title,
      bookingCtaText: row.booking_cta_text ?? d.bookingCta.text,
      seoTitle: row.seo_default_title ?? d.seo.title,
      seoDescription: row.seo_default_description ?? d.seo.description,
    },
  };
}

function logReadError(scope: string, error: { message: string } | null) {
  if (error) console.error(`[content] ${scope}: ${error.message}`);
}

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(CONTENT_TAGS.settings);
  cacheLife("hours");
  const db = createSupabasePublicClient();
  if (!db) return withDefaults(EMPTY_SETTINGS);
  const { data, error } = await db.from("site_settings").select("*").eq("id", 1).maybeSingle();
  logReadError("settings", error);
  return withDefaults(data ?? EMPTY_SETTINGS);
}

export async function getServiceCategories(): Promise<ServiceCategory[]> {
  "use cache";
  cacheTag(CONTENT_TAGS.services);
  cacheLife("hours");
  const db = createSupabasePublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("service_categories")
    .select("*")
    .eq("status", "published")
    .order("display_order")
    .order("name");
  logReadError("categories", error);
  return data ?? [];
}

export async function getServices(): Promise<Service[]> {
  "use cache";
  cacheTag(CONTENT_TAGS.services);
  cacheLife("hours");
  const db = createSupabasePublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("services")
    .select("*, category:service_categories(id, slug, name)")
    .eq("status", "published")
    .order("display_order")
    .order("name");
  logReadError("services", error);
  return (data as Service[] | null) ?? [];
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  "use cache";
  cacheTag(CONTENT_TAGS.services);
  cacheLife("hours");
  const db = createSupabasePublicClient();
  if (!db) return null;
  const { data, error } = await db
    .from("services")
    .select("*, category:service_categories(id, slug, name)")
    .eq("status", "published")
    .eq("slug", slug)
    .maybeSingle();
  logReadError("service", error);
  return (data as Service | null) ?? null;
}

export async function getGalleryItems(): Promise<GalleryItem[]> {
  "use cache";
  cacheTag(CONTENT_TAGS.gallery);
  cacheLife("hours");
  const db = createSupabasePublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("gallery_items")
    .select("*, category:service_categories(id, slug, name)")
    .eq("status", "published")
    .order("display_order")
    .order("created_at", { ascending: false });
  logReadError("gallery", error);
  return (data as GalleryItem[] | null) ?? [];
}

export async function getTeamMembers(): Promise<TeamMember[]> {
  "use cache";
  cacheTag(CONTENT_TAGS.team);
  cacheLife("hours");
  const db = createSupabasePublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("team_members")
    .select("*")
    .eq("status", "published")
    .order("display_order")
    .order("full_name");
  logReadError("team", error);
  return data ?? [];
}

export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheTag(CONTENT_TAGS.testimonials);
  cacheLife("hours");
  const db = createSupabasePublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("testimonials")
    .select("*")
    .eq("status", "published")
    .order("display_order")
    .order("created_at", { ascending: false });
  logReadError("testimonials", error);
  return data ?? [];
}

export async function getInstagramPosts(): Promise<InstagramPost[]> {
  "use cache";
  cacheTag(CONTENT_TAGS.instagram);
  cacheLife("hours");
  const db = createSupabasePublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("instagram_posts")
    .select("*")
    .eq("status", "published")
    .order("display_order")
    .limit(12);
  logReadError("instagram", error);
  return data ?? [];
}

/** Promotions have time windows, so they are cached for minutes only. */
export async function getActivePromotions(): Promise<Promotion[]> {
  "use cache";
  cacheTag(CONTENT_TAGS.promotions);
  cacheLife("minutes");
  const db = createSupabasePublicClient();
  if (!db) return [];
  const { data, error } = await db.from("promotions").select("*").order("display_order").limit(3);
  logReadError("promotions", error);
  return data ?? [];
}

/**
 * Journal entries. Scheduled posts (future published_at) are hidden by RLS;
 * the short cache life means they appear within ~15 minutes of their time.
 */
export async function getBlogPosts(locale = "it"): Promise<BlogPost[]> {
  "use cache";
  cacheTag(CONTENT_TAGS.journal);
  cacheLife("minutes");
  const db = createSupabasePublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("blog_posts")
    .select("*, category:blog_categories(id, slug, name)")
    .eq("status", "published")
    .eq("locale", locale)
    .order("published_at", { ascending: false });
  logReadError("journal", error);
  return (data as BlogPost[] | null) ?? [];
}

export async function getBlogPostBySlug(slug: string, locale = "it"): Promise<BlogPost | null> {
  "use cache";
  cacheTag(CONTENT_TAGS.journal);
  cacheLife("minutes");
  const db = createSupabasePublicClient();
  if (!db) return null;
  const { data, error } = await db
    .from("blog_posts")
    .select("*, category:blog_categories(id, slug, name)")
    .eq("status", "published")
    .eq("locale", locale)
    .eq("slug", slug)
    .maybeSingle();
  logReadError("journal post", error);
  return (data as BlogPost | null) ?? null;
}

export async function getBlogCategories(): Promise<BlogCategory[]> {
  "use cache";
  cacheTag(CONTENT_TAGS.journal);
  cacheLife("hours");
  const db = createSupabasePublicClient();
  if (!db) return [];
  const { data, error } = await db.from("blog_categories").select("*").order("display_order");
  logReadError("journal categories", error);
  return data ?? [];
}

export async function getCopyrightYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
