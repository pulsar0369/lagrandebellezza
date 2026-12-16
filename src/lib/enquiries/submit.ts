import "server-only";
import { enquirySchema, ENQUIRY_CATEGORIES, fieldErrors } from "@/lib/validation/schemas";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { enquiryAcknowledgementEmail, enquiryNotificationEmail } from "@/lib/email/templates";
import { salonNotificationRecipients, sendEmail } from "@/lib/email/send";
import { getSiteSettings } from "@/lib/data/public";
import { resolveFreshaUrl } from "@/lib/booking/fresha";
import { publicEnv } from "@/lib/env";

export type EnquiryResult =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error"; message: string; fieldErrors?: Record<string, string>; values?: Record<string, string> };

const MIN_FILL_MS = 2500;
const MAX_FILL_MS = 1000 * 60 * 60 * 24;

/** Heuristic spam signals that are cheap and privacy-friendly. */
export function looksLikeSpam(message: string): boolean {
  const links = message.match(/https?:\/\/|www\./gi)?.length ?? 0;
  return links > 2 || /\[url=|<a\s+href/i.test(message);
}

export async function submitEnquiry(raw: Record<string, string>, rateKey: string, now = Date.now()): Promise<EnquiryResult> {
  const keep = { name: raw.name ?? "", email: raw.email ?? "", phone: raw.phone ?? "", category: raw.category ?? "general", message: raw.message ?? "" };
  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) {
    const errors = fieldErrors(parsed.error);
    // Honeypot / timing failures get a generic, silent-looking success to avoid tipping off bots.
    if (errors.company) return { status: "success" };
    return { status: "error", message: "Controlla i campi evidenziati.", fieldErrors: errors, values: keep };
  }
  const data = parsed.data;
  const elapsed = now - data.startedAt;
  if (elapsed < MIN_FILL_MS || elapsed > MAX_FILL_MS || looksLikeSpam(data.message)) {
    return { status: "success" };
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return { status: "error", message: "Il modulo non è ancora attivo. Contattaci per telefono o email.", values: keep };
  }

  const { data: id, error } = await admin.rpc("submit_enquiry", {
    p_name: data.name,
    p_email: data.email,
    p_phone: data.phone,
    p_category: data.category,
    p_message: data.message,
    p_marketing_consent: data.marketing,
    p_rate_key: rateKey,
  });

  if (error) {
    if (error.message.includes("rate_limited")) {
      return { status: "error", message: "Hai inviato troppe richieste. Riprova tra un'ora, oppure chiamaci.", values: keep };
    }
    console.error("[enquiry] insert failed:", error.code);
    return { status: "error", message: "Non è stato possibile inviare il messaggio. Riprova più tardi.", values: keep };
  }

  // Emails are best-effort: the enquiry is already safely stored.
  const settings = await getSiteSettings();
  const categoryLabel = ENQUIRY_CATEGORIES.find((c) => c.value === data.category)?.label ?? data.category;
  const recipients = salonNotificationRecipients();
  const tasks: Array<Promise<unknown>> = [];
  if (recipients.length) {
    const mail = enquiryNotificationEmail({
      salonName: settings.salon_name,
      adminUrl: `${publicEnv.siteUrl}/admin/enquiries/${id}`,
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      categoryLabel,
      message: data.message,
      marketingConsent: data.marketing,
    });
    tasks.push(sendEmail({ to: recipients, replyTo: data.email, ...mail }));
  }
  const ack = enquiryAcknowledgementEmail({
    salonName: settings.salon_name,
    name: data.name,
    bookingUrl: resolveFreshaUrl({ settingsUrl: settings.fresha_booking_url }),
  });
  tasks.push(sendEmail({ to: data.email, replyTo: settings.email ?? undefined, ...ack }));
  await Promise.allSettled(tasks);

  return { status: "success" };
}
