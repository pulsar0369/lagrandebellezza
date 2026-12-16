/**
 * Declarative registry of admin-managed content types. One definition drives
 * the list page, the edit form, validation, image uploads and cache
 * revalidation. Field descriptors are plain data so they can be passed to the
 * client form component.
 */
import type { z } from "zod";
import {
  blogCategorySchema,
  blogPostSchema,
  galleryItemSchema,
  instagramPostSchema,
  promotionSchema,
  serviceCategorySchema,
  serviceSchema,
  teamMemberSchema,
  testimonialSchema,
} from "@/lib/validation/schemas";
import { CONTENT_TAGS } from "@/lib/data/content-tags";
import type { StorageBucket } from "@/lib/storage";

export type OptionSource = "service_categories" | "services" | "blog_categories";

export type FieldDef =
  | { type: "text"; name: string; label: string; required?: boolean; maxLength?: number; help?: string; placeholder?: string; width?: "full" | "half" }
  | { type: "slug"; name: string; label: string; from: string; help?: string; width?: "full" | "half" }
  | { type: "textarea"; name: string; label: string; rows?: number; maxLength?: number; help?: string; markdown?: boolean; required?: boolean }
  | { type: "number"; name: string; label: string; step?: string; min?: number; help?: string; width?: "full" | "half"; suffix?: string }
  | { type: "url"; name: string; label: string; help?: string; placeholder?: string; width?: "full" | "half" }
  | { type: "date"; name: string; label: string; help?: string; width?: "full" | "half" }
  | { type: "datetime"; name: string; label: string; help?: string; width?: "full" | "half" }
  | { type: "select"; name: string; label: string; options: Array<{ value: string; label: string }>; help?: string; width?: "full" | "half" }
  | { type: "relation"; name: string; label: string; source: OptionSource; help?: string; width?: "full" | "half" }
  | { type: "checkbox"; name: string; label: string; help?: string }
  | { type: "tags"; name: string; label: string; help?: string }
  | { type: "image"; name: string; label: string; altField?: string; required?: boolean; help?: string; dimsFields?: [string, string] }
  | { type: "status"; name: "status"; label: string };

export type FieldGroup = { title: string; description?: string; fields: FieldDef[] };

export type EntityDef = {
  key: string;
  table:
    | "services"
    | "service_categories"
    | "gallery_items"
    | "team_members"
    | "testimonials"
    | "blog_posts"
    | "blog_categories"
    | "instagram_posts"
    | "promotions";
  label: string;
  labelSingular: string;
  description: string;
  bucket: StorageBucket;
  schema: z.ZodType;
  groups: FieldGroup[];
  list: { title: string; subtitle?: string; image?: string; hasStatus: boolean; orderBy: string; ascending: boolean };
  tag: string;
  /** Public path(s) to show "view on site" */
  publicPath?: (row: Record<string, unknown>) => string | null;
};

const STATUS_FIELD: FieldDef = { type: "status", name: "status", label: "Pubblicazione" };
const ORDER_FIELD: FieldDef = {
  type: "number",
  name: "display_order",
  label: "Ordine di visualizzazione",
  help: "Numeri più bassi appaiono prima.",
  width: "half",
  min: 0,
};

export const ENTITIES: Record<string, EntityDef> = {
  services: {
    key: "services",
    table: "services",
    label: "Servizi",
    labelSingular: "Servizio",
    description: "Il catalogo dei servizi mostrato sul sito. I prezzi sono facoltativi: inseriscili solo se confermati.",
    bucket: "service-images",
    schema: serviceSchema,
    tag: CONTENT_TAGS.services,
    list: { title: "name", subtitle: "short_description", image: "image_path", hasStatus: true, orderBy: "display_order", ascending: true },
    publicPath: (r) => (r.status === "published" ? `/services/${r.slug}` : null),
    groups: [
      {
        title: "Contenuto",
        fields: [
          { type: "text", name: "name", label: "Nome del servizio", required: true, maxLength: 120, width: "half" },
          { type: "slug", name: "slug", label: "Indirizzo pagina (slug)", from: "name", width: "half", help: "Es. balayage → /services/balayage" },
          { type: "relation", name: "category_id", label: "Categoria", source: "service_categories", width: "half" },
          { type: "checkbox", name: "is_featured", label: "In evidenza in homepage" },
          { type: "textarea", name: "short_description", label: "Descrizione breve", rows: 3, maxLength: 300 },
          { type: "textarea", name: "description", label: "Descrizione completa", rows: 10, markdown: true },
        ],
      },
      {
        title: "Immagine",
        fields: [{ type: "image", name: "image_path", label: "Foto del servizio", altField: "image_alt" }],
      },
      {
        title: "Prezzo, durata e prenotazione",
        description: "Lascia vuoti i campi non confermati: non verranno mostrati.",
        fields: [
          { type: "number", name: "price_from", label: "Prezzo a partire da (€)", step: "0.01", min: 0, width: "half" },
          { type: "number", name: "duration_minutes", label: "Durata (minuti)", min: 5, width: "half" },
          { type: "text", name: "price_note", label: "Nota sul prezzo", maxLength: 120, help: "Es. «Varia in base alla lunghezza»" },
          {
            type: "url",
            name: "fresha_url",
            label: "Link Fresha specifico per questo servizio",
            placeholder: "https://www.fresha.com/…",
            help: "Facoltativo. Se vuoto si usa il link di prenotazione generale.",
          },
        ],
      },
      {
        title: "SEO",
        fields: [
          { type: "text", name: "seo_title", label: "Titolo SEO", maxLength: 70, help: "Max 70 caratteri. Se vuoto: «<nome> ad Arese»." },
          { type: "textarea", name: "seo_description", label: "Meta description", rows: 2, maxLength: 170 },
        ],
      },
      { title: "Pubblicazione", fields: [STATUS_FIELD, ORDER_FIELD] },
    ],
  },

  categories: {
    key: "categories",
    table: "service_categories",
    label: "Categorie servizi",
    labelSingular: "Categoria",
    description: "Raggruppano i servizi e i lavori della galleria (es. Colore e balayage).",
    bucket: "service-images",
    schema: serviceCategorySchema,
    tag: CONTENT_TAGS.services,
    list: { title: "name", subtitle: "description", hasStatus: true, orderBy: "display_order", ascending: true },
    publicPath: (r) => (r.status === "published" ? `/services#${r.slug}` : null),
    groups: [
      {
        title: "Contenuto",
        fields: [
          { type: "text", name: "name", label: "Nome", required: true, maxLength: 120, width: "half" },
          { type: "slug", name: "slug", label: "Slug", from: "name", width: "half" },
          { type: "textarea", name: "description", label: "Descrizione", rows: 3, maxLength: 1000 },
          { type: "image", name: "image_path", label: "Immagine", altField: "image_alt" },
        ],
      },
      {
        title: "SEO",
        fields: [
          { type: "text", name: "seo_title", label: "Titolo SEO", maxLength: 70 },
          { type: "textarea", name: "seo_description", label: "Meta description", rows: 2, maxLength: 170 },
        ],
      },
      { title: "Pubblicazione", fields: [STATUS_FIELD, ORDER_FIELD] },
    ],
  },

  gallery: {
    key: "gallery",
    table: "gallery_items",
    label: "Galleria",
    labelSingular: "Lavoro",
    description: "Trasformazioni e foto del salone. Pubblica solo immagini per cui hai il consenso della cliente.",
    bucket: "gallery-images",
    schema: galleryItemSchema,
    tag: CONTENT_TAGS.gallery,
    list: { title: "title", subtitle: "description", image: "image_path", hasStatus: true, orderBy: "display_order", ascending: true },
    publicPath: (r) => (r.status === "published" ? "/transformations" : null),
    groups: [
      {
        title: "Tipo e descrizione",
        fields: [
          {
            type: "select",
            name: "kind",
            label: "Tipo",
            width: "half",
            options: [
              { value: "single", label: "Foto singola" },
              { value: "before_after", label: "Prima e dopo" },
            ],
          },
          { type: "relation", name: "category_id", label: "Categoria", source: "service_categories", width: "half" },
          { type: "relation", name: "service_id", label: "Servizio collegato", source: "services", width: "half" },
          { type: "text", name: "title", label: "Titolo", maxLength: 160, width: "half" },
          { type: "textarea", name: "description", label: "Descrizione", rows: 3, maxLength: 1000 },
        ],
      },
      {
        title: "Immagini",
        description: "Per «Prima e dopo» carica entrambe le foto con la stessa inquadratura.",
        fields: [
          { type: "image", name: "image_path", label: "Foto (o «dopo»)", altField: "image_alt", required: true, dimsFields: ["image_width", "image_height"] },
          { type: "image", name: "before_image_path", label: "Foto «prima» (solo per Prima e dopo)", altField: "before_image_alt" },
        ],
      },
      {
        title: "Consenso e pubblicazione",
        fields: [
          {
            type: "checkbox",
            name: "consent_confirmed",
            label: "Confermo di avere il consenso della cliente alla pubblicazione di queste immagini",
            help: "Obbligatorio per pubblicare. Conserva il consenso scritto in salone.",
          },
          { type: "checkbox", name: "is_featured", label: "In evidenza in homepage" },
          STATUS_FIELD,
          ORDER_FIELD,
        ],
      },
    ],
  },

  team: {
    key: "team",
    table: "team_members",
    label: "Team",
    labelSingular: "Profilo",
    description: "Le persone del salone. Inserisci solo informazioni approvate dagli interessati.",
    bucket: "team-images",
    schema: teamMemberSchema,
    tag: CONTENT_TAGS.team,
    list: { title: "full_name", subtitle: "role_title", image: "portrait_path", hasStatus: true, orderBy: "display_order", ascending: true },
    publicPath: (r) => (r.status === "published" ? `/team#${r.slug}` : null),
    groups: [
      {
        title: "Profilo",
        fields: [
          { type: "text", name: "full_name", label: "Nome e cognome", required: true, maxLength: 120, width: "half" },
          { type: "slug", name: "slug", label: "Slug", from: "full_name", width: "half" },
          { type: "text", name: "role_title", label: "Ruolo", maxLength: 120, width: "half", placeholder: "Es. Colorist" },
          { type: "url", name: "instagram_url", label: "Instagram personale", width: "half", placeholder: "https://instagram.com/…" },
          { type: "tags", name: "specialisations", label: "Specializzazioni", help: "Separate da virgola. Es. Balayage, Biondi, Tagli corti" },
          { type: "textarea", name: "bio", label: "Biografia", rows: 8, maxLength: 4000 },
        ],
      },
      { title: "Ritratto", fields: [{ type: "image", name: "portrait_path", label: "Ritratto", altField: "portrait_alt" }] },
      { title: "Pubblicazione", fields: [STATUS_FIELD, ORDER_FIELD] },
    ],
  },

  testimonials: {
    key: "testimonials",
    table: "testimonials",
    label: "Recensioni",
    labelSingular: "Recensione",
    description: "Solo recensioni autentiche, riportate fedelmente, con il permesso di pubblicarle.",
    bucket: "site-assets",
    schema: testimonialSchema,
    tag: CONTENT_TAGS.testimonials,
    list: { title: "display_name", subtitle: "body", hasStatus: true, orderBy: "display_order", ascending: true },
    groups: [
      {
        title: "Recensione",
        fields: [
          { type: "text", name: "display_name", label: "Nome visualizzato", required: true, maxLength: 80, width: "half", help: "Es. «Giulia R.»" },
          {
            type: "select",
            name: "source",
            label: "Fonte",
            width: "half",
            options: [
              { value: "google", label: "Google" },
              { value: "fresha", label: "Fresha" },
              { value: "instagram", label: "Instagram" },
              { value: "in_salon", label: "In salone" },
              { value: "other", label: "Altro" },
            ],
          },
          { type: "textarea", name: "body", label: "Testo della recensione", rows: 5, maxLength: 1500, required: true },
          {
            type: "select",
            name: "rating",
            label: "Valutazione (se presente nell'originale)",
            width: "half",
            options: [
              { value: "", label: "Nessuna" },
              { value: "5", label: "5 / 5" },
              { value: "4", label: "4 / 5" },
              { value: "3", label: "3 / 5" },
              { value: "2", label: "2 / 5" },
              { value: "1", label: "1 / 5" },
            ],
          },
          { type: "date", name: "review_date", label: "Data della recensione", width: "half" },
          { type: "url", name: "source_url", label: "Link alla recensione originale" },
          {
            type: "checkbox",
            name: "genuine_confirmed",
            label: "Confermo che la recensione è autentica, riportata fedelmente, e che posso pubblicarla",
          },
        ],
      },
      { title: "Pubblicazione", fields: [STATUS_FIELD, ORDER_FIELD] },
    ],
  },

  journal: {
    key: "journal",
    table: "blog_posts",
    label: "Journal",
    labelSingular: "Articolo",
    description: "Articoli del blog. Una data futura programma la pubblicazione.",
    bucket: "blog-images",
    schema: blogPostSchema,
    tag: CONTENT_TAGS.journal,
    list: { title: "title", subtitle: "excerpt", image: "cover_image_path", hasStatus: true, orderBy: "updated_at", ascending: false },
    publicPath: (r) => (r.status === "published" && typeof r.published_at === "string" && Date.parse(r.published_at) <= Date.now() ? `/journal/${r.slug}` : null),
    groups: [
      {
        title: "Articolo",
        fields: [
          { type: "text", name: "title", label: "Titolo", required: true, maxLength: 200 },
          { type: "slug", name: "slug", label: "Slug", from: "title", width: "half" },
          { type: "relation", name: "category_id", label: "Categoria", source: "blog_categories", width: "half" },
          { type: "textarea", name: "excerpt", label: "Sommario", rows: 3, maxLength: 400 },
          {
            type: "textarea",
            name: "body",
            label: "Testo",
            rows: 18,
            markdown: true,
            help: "Formattazione: ## Titoletto, ### Sottotitolo, - elenco, **grassetto**, *corsivo*, [testo](https://link). Riga vuota = nuovo paragrafo.",
          },
          { type: "text", name: "author_name", label: "Autore", maxLength: 120, width: "half" },
        ],
      },
      { title: "Copertina", fields: [{ type: "image", name: "cover_image_path", label: "Immagine di copertina", altField: "cover_image_alt" }] },
      {
        title: "SEO",
        fields: [
          { type: "text", name: "seo_title", label: "Titolo SEO", maxLength: 70 },
          { type: "textarea", name: "seo_description", label: "Meta description", rows: 2, maxLength: 170 },
        ],
      },
      {
        title: "Pubblicazione",
        description: "Per programmare: stato «Pubblicato» e data futura. L'articolo apparirà automaticamente (entro pochi minuti dall'orario).",
        fields: [STATUS_FIELD, { type: "datetime", name: "published_at", label: "Data di pubblicazione", width: "half" }],
      },
    ],
  },

  "journal-categories": {
    key: "journal-categories",
    table: "blog_categories",
    label: "Categorie Journal",
    labelSingular: "Categoria",
    description: "Categorie degli articoli.",
    bucket: "blog-images",
    schema: blogCategorySchema,
    tag: CONTENT_TAGS.journal,
    list: { title: "name", subtitle: "description", hasStatus: false, orderBy: "display_order", ascending: true },
    groups: [
      {
        title: "Categoria",
        fields: [
          { type: "text", name: "name", label: "Nome", required: true, maxLength: 120, width: "half" },
          { type: "slug", name: "slug", label: "Slug", from: "name", width: "half" },
          { type: "textarea", name: "description", label: "Descrizione", rows: 3, maxLength: 500 },
          ORDER_FIELD,
        ],
      },
    ],
  },

  instagram: {
    key: "instagram",
    table: "instagram_posts",
    label: "Instagram",
    labelSingular: "Post",
    description: "Selezione manuale di immagini dal profilo Instagram, con link al post originale.",
    bucket: "site-assets",
    schema: instagramPostSchema,
    tag: CONTENT_TAGS.instagram,
    list: { title: "caption", subtitle: "permalink", image: "image_path", hasStatus: true, orderBy: "display_order", ascending: true },
    groups: [
      {
        title: "Post",
        fields: [
          { type: "image", name: "image_path", label: "Immagine", altField: "image_alt", required: true },
          { type: "url", name: "permalink", label: "Link al post Instagram", placeholder: "https://www.instagram.com/p/…" },
          { type: "textarea", name: "caption", label: "Didascalia (uso interno)", rows: 2, maxLength: 500 },
          STATUS_FIELD,
          ORDER_FIELD,
        ],
      },
    ],
  },

  promotions: {
    key: "promotions",
    table: "promotions",
    label: "In evidenza",
    labelSingular: "Annuncio",
    description: "Un breve annuncio mostrato sotto l'apertura della homepage, con date di inizio e fine.",
    bucket: "site-assets",
    schema: promotionSchema,
    tag: CONTENT_TAGS.promotions,
    list: { title: "title", subtitle: "body", hasStatus: true, orderBy: "display_order", ascending: true },
    groups: [
      {
        title: "Annuncio",
        fields: [
          { type: "text", name: "title", label: "Titolo", required: true, maxLength: 160 },
          { type: "textarea", name: "body", label: "Testo", rows: 2, maxLength: 1000 },
          { type: "text", name: "cta_label", label: "Testo del link", maxLength: 60, width: "half" },
          { type: "text", name: "cta_url", label: "Link", width: "half", placeholder: "/services oppure https://…" },
          { type: "datetime", name: "starts_at", label: "Inizio", width: "half" },
          { type: "datetime", name: "ends_at", label: "Fine", width: "half" },
          STATUS_FIELD,
          ORDER_FIELD,
        ],
      },
    ],
  },
};

export const ENTITY_KEYS = Object.keys(ENTITIES);

export function getEntity(key: string): EntityDef | null {
  return Object.prototype.hasOwnProperty.call(ENTITIES, key) ? ENTITIES[key] : null;
}

export function imageFields(entity: EntityDef) {
  return entity.groups.flatMap((g) => g.fields).filter((f): f is Extract<FieldDef, { type: "image" }> => f.type === "image");
}

/** Client-safe projection of an entity definition (no Zod schema, no functions). */
export function clientEntity(entity: EntityDef) {
  return { key: entity.key, label: entity.label, labelSingular: entity.labelSingular, groups: entity.groups };
}
export type ClientEntity = ReturnType<typeof clientEntity>;
