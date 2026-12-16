/**
 * Brand defaults. These are EDITORIAL COPY defaults (taken from the project
 * brief) used until the owner edits them in /admin/settings.
 *
 * Business FACTS (address, phone, email, hours, prices, staff, reviews, Fresha
 * links) are intentionally absent: they must be supplied by the owner and are
 * stored in the database. Nothing here should ever be presented as verified
 * business information.
 */
export const siteDefaults = {
  salonName: "La Grande Bellezza Hair & Beauty",
  shortName: "La Grande Bellezza",
  locality: "Arese",
  region: "Lombardia",
  areaLabel: "Arese · Milano",
  defaultLocale: "it",
  locales: ["it"] as const, // add "en" when English content is ready
  hero: {
    eyebrow: "Hair & Beauty · Arese, Milano",
    title: "La bellezza è un’arte.",
    subtitle: "I tuoi capelli. La tua identità. La tua bellezza.",
    text: "Un luogo in cui la bellezza incontra creatività, competenza ed espressione personale.",
    primaryCta: "Prenota la tua esperienza",
    secondaryCta: "Scopri il nostro mondo",
  },
  manifesto: {
    title: "Ogni dettaglio, una scelta.",
    body:
      "Crediamo in una bellezza che non si impone, ma si rivela. Ascoltiamo prima di proporre, osserviamo prima di agire. Ogni taglio, ogni sfumatura di colore nasce da un dialogo: con te, con i tuoi capelli, con il tuo modo di vivere.\n\nIl risultato è un’eleganza naturale, costruita con precisione e pensata per durare oltre il giorno in salone.",
  },
  philosophy: {
    title: "La consulenza viene prima di tutto.",
    body:
      "Ogni percorso inizia con un confronto. Analizziamo la struttura del capello, il colore naturale, le abitudini quotidiane e i tuoi desideri, per costruire una proposta su misura, realistica e rispettosa dei tuoi capelli.",
  },
  about: {
    title: "Un atelier dedicato ai capelli.",
    intro: "Artigianalità, ascolto e misura: i principi che guidano ogni nostro gesto.",
    body:
      "La Grande Bellezza nasce dall’idea che la cura dei capelli sia una forma di espressione personale. Un ambiente raccolto e luminoso, un tempo dedicato solo a te, un approccio che unisce tecnica e sensibilità estetica.\n\nNon seguiamo formule standard: ogni cliente è un progetto a sé. Per questo diamo grande valore alla consulenza iniziale, alla scelta dei prodotti e alla cura che continua anche a casa.",
  },
  bookingCta: {
    title: "Il tuo momento ti aspetta.",
    text: "Scegli il servizio, il giorno e l’orario che preferisci. Prenoti in pochi istanti, online.",
  },
  seo: {
    title: "La Grande Bellezza Hair & Beauty · Parrucchiere ad Arese (Milano)",
    description:
      "Salone di bellezza ad Arese, alle porte di Milano: tagli su misura, colore, balayage, biondi e trattamenti per capelli. Prenota online.",
  },
} as const;

export const mainNavigation = [
  { href: "/services", label: "Servizi" },
  { href: "/transformations", label: "Trasformazioni" },
  { href: "/about", label: "Il salone" },
  { href: "/team", label: "Team" },
  { href: "/journal", label: "Journal" },
  { href: "/contact", label: "Contatti" },
] as const;

export const WEEK_DAYS = [
  { key: "monday", label: "Lunedì", schema: "Monday" },
  { key: "tuesday", label: "Martedì", schema: "Tuesday" },
  { key: "wednesday", label: "Mercoledì", schema: "Wednesday" },
  { key: "thursday", label: "Giovedì", schema: "Thursday" },
  { key: "friday", label: "Venerdì", schema: "Friday" },
  { key: "saturday", label: "Sabato", schema: "Saturday" },
  { key: "sunday", label: "Domenica", schema: "Sunday" },
] as const;

export type WeekDayKey = (typeof WEEK_DAYS)[number]["key"];
