import "server-only";
import { isEmailConfigured, serverEnv } from "@/lib/env.server";
import { publicEnv } from "@/lib/env";
import { resolveFreshaUrl } from "@/lib/booking/fresha";
import { LEGAL_TEXTS_APPROVED } from "@/config/legal";
import type { Tables } from "@/types/database";

export type ReadinessItem = { key: string; ok: boolean; label: string; detail: string; href?: string };

/** Launch checklist shown on the dashboard. Reflects real configuration only. */
export function readiness(settings: Tables<"site_settings"> | null): ReadinessItem[] {
  const s = settings;
  return [
    {
      key: "fresha",
      ok: Boolean(resolveFreshaUrl({ settingsUrl: s?.fresha_booking_url })),
      label: "Link di prenotazione Fresha",
      detail: "Senza link Fresha i pulsanti «Prenota» rimandano alla pagina Contatti.",
      href: "/admin/settings#business",
    },
    {
      key: "contact",
      ok: Boolean(s?.address_line && s?.phone && s?.email),
      label: "Indirizzo, telefono ed email",
      detail: "Dati obbligatori per footer, pagina Contatti e dati strutturati Google.",
      href: "/admin/settings#business",
    },
    { key: "hours", ok: Boolean(s?.opening_hours), label: "Orari di apertura", detail: "Mostrati nel footer, nei contatti e su Google.", href: "/admin/settings#business" },
    { key: "legal", ok: Boolean(s?.legal_company_name && s?.legal_vat_number), label: "Ragione sociale e P.IVA", detail: "Obbligatori per legge sui siti di attività commerciali in Italia.", href: "/admin/settings#business" },
    { key: "hero", ok: Boolean(s?.hero_image_path), label: "Foto di apertura (hero)", detail: "Al momento è mostrata una composizione grafica temporanea.", href: "/admin/settings#content" },
    { key: "email", ok: isEmailConfigured, label: "Notifiche email (Resend)", detail: "Le richieste vengono comunque salvate; senza Resend non arrivano email." },
    { key: "service", ok: Boolean(serverEnv.supabaseSecretKey), label: "Chiave server Supabase", detail: "Necessaria per il modulo di contatto, gli inviti e il contatore dei click." },
    { key: "analytics", ok: Boolean(publicEnv.gaMeasurementId), label: "Google Analytics 4", detail: "Facoltativo. Si attiva solo dopo il consenso del visitatore." },
    { key: "legaltexts", ok: LEGAL_TEXTS_APPROVED, label: "Testi legali approvati", detail: "Privacy e cookie policy sono bozze da far revisionare a un professionista." },
    { key: "retention", ok: Boolean(serverEnv.enquiryRetentionDays && serverEnv.cronSecret), label: "Conservazione richieste", detail: "Imposta ENQUIRY_RETENTION_DAYS e CRON_SECRET per la cancellazione automatica." },
  ];
}
