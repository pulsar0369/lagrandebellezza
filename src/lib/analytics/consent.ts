/**
 * Cookie consent state (Italian Garante guidelines / GDPR / ePrivacy):
 *  - only technically necessary cookies are used before a choice is made;
 *  - "Rifiuta" is as easy as "Accetta";
 *  - the choice is stored for 6 months and can be changed at any time
 *    via "Preferenze cookie" in the footer.
 */
export const CONSENT_COOKIE = "lgb_consent";
export const CONSENT_VERSION = 1;
export const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 182; // ~6 months
export const OPEN_PREFERENCES_EVENT = "lgb:open-cookie-preferences";

export type ConsentState = {
  version: number;
  analytics: boolean;
  decidedAt: string;
};

export function parseConsent(raw: string | undefined | null): ConsentState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as Partial<ConsentState>;
    if (parsed.version !== CONSENT_VERSION || typeof parsed.analytics !== "boolean") return null;
    return { version: CONSENT_VERSION, analytics: parsed.analytics, decidedAt: String(parsed.decidedAt ?? "") };
  } catch {
    return null;
  }
}

export function readConsentCookie(): ConsentState | null {
  if (typeof document === "undefined") return null;
  const entry = document.cookie.split("; ").find((c) => c.startsWith(`${CONSENT_COOKIE}=`));
  return parseConsent(entry?.slice(CONSENT_COOKIE.length + 1));
}

export function writeConsentCookie(analytics: boolean): ConsentState {
  const state: ConsentState = { version: CONSENT_VERSION, analytics, decidedAt: new Date().toISOString() };
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(state))}; Max-Age=${CONSENT_MAX_AGE_SECONDS}; Path=/; SameSite=Lax${secure}`;
  return state;
}

/** Removes Google Analytics cookies after consent is withdrawn. */
export function clearAnalyticsCookies() {
  const host = location.hostname;
  const domains = ["", host, `.${host}`, `.${host.split(".").slice(-2).join(".")}`];
  document.cookie.split("; ").forEach((c) => {
    const name = c.split("=")[0];
    if (name === "_ga" || name.startsWith("_ga_") || name === "_gid" || name === "_gat") {
      domains.forEach((d) => {
        document.cookie = `${name}=; Max-Age=0; Path=/${d ? `; Domain=${d}` : ""}`;
      });
    }
  });
}
