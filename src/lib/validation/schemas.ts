import { z } from "zod";
import { isOfficialFreshaUrl } from "@/lib/booking/fresha";

/* ------------------------------------------------------------------ helpers */

const trimmed = (max: number) => z.string().trim().max(max, `Massimo ${max} caratteri`);

/** Empty string → null, for optional text fields coming from forms. */
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Massimo ${max} caratteri`)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional()
    .transform((v) => v ?? null);

const httpsUrl = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional()
  .transform((v) => v ?? null)
  .refine((v) => v === null || /^https:\/\/[^\s]+$/i.test(v), "Inserisci un indirizzo che inizi con https://");

export const freshaUrlField = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional()
  .transform((v) => v ?? null)
  .refine((v) => v === null || isOfficialFreshaUrl(v), "Deve essere un link ufficiale Fresha (https://…fresha.com/…)");

export const slugField = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Obbligatorio")
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Solo lettere minuscole, numeri e trattini (es. balayage-naturale)");

const status = z.enum(["draft", "published", "archived"]);
const checkbox = z
  .union([z.literal("on"), z.literal("true"), z.literal("false"), z.literal(""), z.boolean()])
  .optional()
  .transform((v) => v === true || v === "on" || v === "true");
const order = z.coerce.number().int().min(0).max(100000).default(0);
const uuidOrNull = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional()
  .transform((v) => v ?? null)
  .refine((v) => v === null || z.uuid().safeParse(v).success, "Valore non valido");

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " e ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/* ----------------------------------------------------------- public forms */

export const ENQUIRY_CATEGORIES = [
  { value: "general", label: "Informazioni generali" },
  { value: "colour", label: "Colore e balayage" },
  { value: "cut", label: "Taglio e styling" },
  { value: "treatment", label: "Trattamenti" },
  { value: "bridal", label: "Sposa ed eventi" },
  { value: "other", label: "Altro" },
] as const;

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Inserisci il tuo nome").max(120),
  email: z.string().trim().toLowerCase().pipe(z.email("Inserisci un indirizzo email valido")).pipe(z.string().max(254)),
  phone: z
    .string()
    .trim()
    .max(40)
    .refine((v) => v === "" || /^[+()\d\s./-]{6,40}$/.test(v), "Numero di telefono non valido")
    .optional()
    .default(""),
  category: z.enum(["general", "colour", "cut", "treatment", "bridal", "other"]).default("general"),
  message: z.string().trim().min(10, "Scrivi almeno qualche parola (min. 10 caratteri)").max(4000),
  privacy: z.literal("on", { error: "È necessario prendere visione dell'informativa privacy" }),
  marketing: checkbox,
  // Anti-spam: honeypot must stay empty; form must not be submitted instantly.
  company: z.string().max(0).optional().default(""),
  startedAt: z.coerce.number().int().positive(),
});
export type EnquiryInput = z.infer<typeof enquirySchema>;

export const ctaClickSchema = z.object({
  source: z.string().trim().min(1).max(60).regex(/^[a-z0-9_:-]+$/i),
  target: z.string().trim().max(120).regex(/^[a-z0-9_:-]*$/i).optional().default("global"),
});

/* -------------------------------------------------------------- admin CRUD */

export const serviceCategorySchema = z.object({
  name: trimmed(120).min(1, "Obbligatorio"),
  slug: slugField,
  description: optionalText(1000),
  image_alt: optionalText(200),
  display_order: order,
  status,
  seo_title: optionalText(70),
  seo_description: optionalText(170),
});

export const serviceSchema = z.object({
  name: trimmed(120).min(1, "Obbligatorio"),
  slug: slugField,
  category_id: uuidOrNull,
  short_description: optionalText(300),
  description: optionalText(8000),
  image_alt: optionalText(200),
  price_from: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : Number(v.replace(",", "."))))
    .refine((v) => v === null || (Number.isFinite(v) && v >= 0 && v < 100000), "Prezzo non valido"),
  price_note: optionalText(120),
  duration_minutes: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : Number(v)))
    .refine((v) => v === null || (Number.isInteger(v) && v >= 5 && v <= 600), "Durata tra 5 e 600 minuti"),
  is_featured: checkbox,
  status,
  fresha_url: freshaUrlField,
  display_order: order,
  seo_title: optionalText(70),
  seo_description: optionalText(170),
});

export const galleryItemSchema = z
  .object({
    kind: z.enum(["single", "before_after"]),
    title: optionalText(160),
    description: optionalText(1000),
    category_id: uuidOrNull,
    service_id: uuidOrNull,
    image_alt: trimmed(200).min(1, "Descrivi l'immagine (testo alternativo)"),
    before_image_alt: optionalText(200),
    is_featured: checkbox,
    consent_confirmed: checkbox,
    status,
    display_order: order,
  })
  .refine((v) => v.status !== "published" || v.consent_confirmed, {
    message: "Per pubblicare conferma di avere il consenso della cliente alla pubblicazione.",
    path: ["consent_confirmed"],
  });

export const teamMemberSchema = z.object({
  full_name: trimmed(120).min(1, "Obbligatorio"),
  slug: slugField,
  role_title: optionalText(120),
  bio: optionalText(4000),
  specialisations: z
    .string()
    .trim()
    .max(600)
    .optional()
    .default("")
    .transform((v) =>
      v
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12),
    ),
  portrait_alt: optionalText(200),
  instagram_url: httpsUrl,
  display_order: order,
  status,
});

export const testimonialSchema = z.object({
  display_name: trimmed(80).min(1, "Obbligatorio"),
  body: trimmed(1500).min(1, "Obbligatorio"),
  rating: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : Number(v)))
    .refine((v) => v === null || (Number.isInteger(v) && v >= 1 && v <= 5), "Valutazione da 1 a 5"),
  source: z.enum(["google", "fresha", "instagram", "in_salon", "other"]),
  source_url: httpsUrl,
  review_date: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .refine((v) => v === null || /^\d{4}-\d{2}-\d{2}$/.test(v), "Data non valida"),
  genuine_confirmed: z.literal("on", {
    error: "Conferma che la recensione è autentica e che hai il permesso di pubblicarla.",
  }),
  status,
  display_order: order,
});

export const blogPostSchema = z
  .object({
    title: trimmed(200).min(1, "Obbligatorio"),
    slug: slugField,
    excerpt: optionalText(400),
    body: z.string().max(60000).default(""),
    cover_image_alt: optionalText(200),
    category_id: uuidOrNull,
    author_name: optionalText(120),
    status,
    published_at: z
      .string()
      .trim()
      .transform((v) => (v === "" ? null : v))
      .refine((v) => v === null || !Number.isNaN(Date.parse(v)), "Data non valida"),
    seo_title: optionalText(70),
    seo_description: optionalText(170),
  })
  .transform((v) => ({
    ...v,
    published_at: v.published_at
      ? new Date(v.published_at).toISOString()
      : v.status === "published"
        ? new Date().toISOString()
        : null,
  }));

export const blogCategorySchema = z.object({
  name: trimmed(120).min(1, "Obbligatorio"),
  slug: slugField,
  description: optionalText(500),
  display_order: order,
});

export const instagramPostSchema = z.object({
  image_alt: trimmed(200).min(1, "Descrivi l'immagine (testo alternativo)"),
  permalink: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .refine(
      (v) => v === null || /^https:\/\/(www\.)?instagram\.com\/[^\s]+$/i.test(v),
      "Deve essere un link instagram.com",
    ),
  caption: optionalText(500),
  status,
  display_order: order,
});

export const promotionSchema = z
  .object({
    title: trimmed(160).min(1, "Obbligatorio"),
    body: optionalText(1000),
    cta_label: optionalText(60),
    cta_url: z
      .string()
      .trim()
      .transform((v) => (v === "" ? null : v))
      .refine((v) => v === null || /^(https:\/\/|\/)[^\s]*$/.test(v), "Link interno (/…) o https://"),
    starts_at: z
      .string()
      .trim()
      .transform((v) => (v === "" ? null : new Date(v).toISOString())),
    ends_at: z
      .string()
      .trim()
      .transform((v) => (v === "" ? null : new Date(v).toISOString())),
    status,
    display_order: order,
  })
  .refine((v) => !v.starts_at || !v.ends_at || v.ends_at > v.starts_at, {
    message: "La fine deve essere successiva all'inizio",
    path: ["ends_at"],
  });

export const enquiryUpdateSchema = z.object({
  id: z.uuid(),
  status: z.enum(["new", "in_progress", "contacted", "closed"]),
  internal_notes: optionalText(5000),
});

const timeField = z
  .string()
  .trim()
  .refine((v) => v === "" || /^([01]\d|2[0-3]):[0-5]\d$/.test(v), "Formato HH:MM");

export const openingHoursSchema = z.array(
  z.object({
    day: z.enum(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]),
    closed: z.boolean(),
    open: timeField,
    close: timeField,
    open2: timeField.optional().default(""),
    close2: timeField.optional().default(""),
  }),
);
export type OpeningHours = z.infer<typeof openingHoursSchema>;

/** Fields any staff member (owner or editor) may edit. */
export const settingsContentSchema = z.object({
  tagline: optionalText(160),
  hero_eyebrow: optionalText(120),
  hero_title: optionalText(160),
  hero_subtitle: optionalText(200),
  hero_text: optionalText(400),
  hero_primary_cta: optionalText(40),
  hero_secondary_cta: optionalText(40),
  hero_image_alt: optionalText(200),
  manifesto_title: optionalText(160),
  manifesto_body: optionalText(3000),
  manifesto_image_alt: optionalText(200),
  philosophy_title: optionalText(160),
  philosophy_body: optionalText(3000),
  philosophy_image_alt: optionalText(200),
  about_title: optionalText(160),
  about_intro: optionalText(400),
  about_body: optionalText(6000),
  about_image_alt: optionalText(200),
  booking_cta_title: optionalText(160),
  booking_cta_text: optionalText(400),
  seo_default_title: optionalText(70),
  seo_default_description: optionalText(170),
  footer_note: optionalText(300),
});

/** Business facts: OWNER only (also enforced by a database trigger). */
export const settingsBusinessSchema = z.object({
  salon_name: trimmed(120).min(1, "Obbligatorio"),
  address_line: optionalText(200),
  postal_code: optionalText(10),
  city: optionalText(80),
  province: optionalText(4),
  latitude: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : Number(v.replace(",", "."))))
    .refine((v) => v === null || (Number.isFinite(v) && v >= -90 && v <= 90), "Latitudine non valida"),
  longitude: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : Number(v.replace(",", "."))))
    .refine((v) => v === null || (Number.isFinite(v) && v >= -180 && v <= 180), "Longitudine non valida"),
  phone: optionalText(40),
  whatsapp: optionalText(40),
  email: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v.toLowerCase()))
    .refine((v) => v === null || z.email().safeParse(v).success, "Email non valida"),
  fresha_booking_url: freshaUrlField,
  instagram_url: httpsUrl,
  facebook_url: httpsUrl,
  tiktok_url: httpsUrl,
  google_maps_url: httpsUrl,
  google_reviews_url: httpsUrl,
  legal_company_name: optionalText(200),
  legal_vat_number: optionalText(30),
  legal_address: optionalText(300),
  legal_rea: optionalText(60),
  opening_hours_json: z
    .string()
    .optional()
    .default("")
    .transform((v, ctx) => {
      if (!v) return null;
      try {
        const parsed = openingHoursSchema.safeParse(JSON.parse(v));
        if (!parsed.success) {
          ctx.addIssue({ code: "custom", message: "Orari non validi" });
          return z.NEVER;
        }
        return parsed.data.some((d) => !d.closed && d.open && d.close) ? parsed.data : null;
      } catch {
        ctx.addIssue({ code: "custom", message: "Orari non validi" });
        return z.NEVER;
      }
    }),
});

export const inviteUserSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Email non valida")),
  full_name: optionalText(120),
  role: z.enum(["owner", "editor"]),
});

export const passwordSchema = z
  .string()
  .min(10, "Almeno 10 caratteri")
  .max(128)
  .regex(/[a-z]/, "Almeno una lettera minuscola")
  .regex(/[A-Z]/, "Almeno una lettera maiuscola")
  .regex(/\d/, "Almeno un numero");

/** Converts FormData to a plain object (single values; last one wins). */
export function formToObject(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  formData.forEach((value, key) => {
    if (typeof value === "string" && !key.startsWith("$ACTION")) out[key] = value;
  });
  return out;
}

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
