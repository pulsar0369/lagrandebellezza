import { WEEK_DAYS } from "@/config/site";
import type { OpeningHours } from "@/lib/validation/schemas";
import type { SiteSettings } from "@/lib/data/public";

export type HoursRow = { key: string; label: string; schemaDay: string; text: string; closed: boolean; slots: Array<[string, string]> };

export function formatOpeningHours(hours: OpeningHours | null): HoursRow[] {
  if (!hours) return [];
  return WEEK_DAYS.map((d) => {
    const entry = hours.find((h) => h.day === d.key);
    const slots: Array<[string, string]> = [];
    if (entry && !entry.closed) {
      if (entry.open && entry.close) slots.push([entry.open, entry.close]);
      if (entry.open2 && entry.close2) slots.push([entry.open2, entry.close2]);
    }
    const closed = !entry || entry.closed || slots.length === 0;
    return {
      key: d.key,
      label: d.label,
      schemaDay: d.schema,
      closed,
      slots,
      text: closed ? "Chiuso" : slots.map(([a, b]) => `${a} – ${b}`).join(" · "),
    };
  });
}

export function fullAddress(s: Pick<SiteSettings, "address_line" | "postal_code" | "city" | "province">): string | null {
  if (!s.address_line) return null;
  const locality = [s.postal_code, s.city, s.province ? `(${s.province})` : null].filter(Boolean).join(" ");
  return [s.address_line, locality].filter(Boolean).join(", ");
}

/** Directions link: the owner's Maps URL, or a directions query built from the confirmed address. */
export function directionsUrl(s: SiteSettings): string | null {
  if (s.google_maps_url) return s.google_maps_url;
  const address = fullAddress(s);
  return address
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${s.salon_name}, ${address}`)}`
    : null;
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function formatDateIt(iso: string | null | undefined): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome" }).format(new Date(iso));
}

export function formatPrice(value: number | null): string | null {
  if (value === null || value === undefined) return null;
  return new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: value % 1 === 0 ? 0 : 2 }).format(value);
}

export function readingTimeMinutes(text: string): number {
  return Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 200));
}
