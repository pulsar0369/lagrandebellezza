export type FormState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | { status: "error"; message: string; fieldErrors?: Record<string, string> };

export const IDLE: FormState = { status: "idle" };

/** Maps Postgres/PostgREST errors to friendly Italian messages (no internals leaked). */
export function dbErrorMessage(error: { code?: string; message?: string } | null): { message: string; fieldErrors?: Record<string, string> } {
  if (!error) return { message: "Errore sconosciuto." };
  const msg = error.message ?? "";
  switch (error.code) {
    case "23505":
      return { message: "Esiste già un elemento con questo indirizzo (slug).", fieldErrors: { slug: "Già in uso: scegline uno diverso." } };
    case "23514":
      if (msg.includes("gallery_publish_requires_consent"))
        return { message: "Per pubblicare serve la conferma del consenso.", fieldErrors: { consent_confirmed: "Obbligatorio per pubblicare." } };
      if (msg.includes("gallery_before_after_needs_before"))
        return { message: "Per «Prima e dopo» carica anche la foto «prima».", fieldErrors: { before_image_path: "Obbligatoria per Prima e dopo." } };
      if (msg.includes("fresha_url"))
        return { message: "Il link Fresha non è valido.", fieldErrors: { fresha_url: "Link non valido." } };
      return { message: "Alcuni valori non rispettano i vincoli richiesti." };
    case "23503":
      return { message: "Elemento collegato ad altri contenuti: impossibile completare l'operazione." };
    case "42501":
      return { message: "Non hai i permessi per questa operazione." };
    case "P0001":
      return { message: msg || "Operazione non consentita." };
    default:
      return { message: "Salvataggio non riuscito. Riprova." };
  }
}
