import { publicEnv } from "@/lib/env";

/**
 * Fresha is the salon's ONLY booking system. The website never stores
 * appointments; it only links to official Fresha booking pages.
 */
export function isOfficialFreshaUrl(value: string | null | undefined): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && (url.hostname === "fresha.com" || url.hostname.endsWith(".fresha.com"));
  } catch {
    return false;
  }
}

/** Environment-level service links, keyed by service slug. */
const ENV_SERVICE_LINKS: Record<string, string | undefined> = {
  balayage: publicEnv.fresha.balayage,
  taglio: publicEnv.fresha.haircut,
  haircut: publicEnv.fresha.haircut,
  trattamenti: publicEnv.fresha.treatments,
  "hair-treatments": publicEnv.fresha.treatments,
};

/**
 * Resolution order (first valid official Fresha URL wins):
 *   1. service-specific URL set in the admin
 *   2. service-specific environment variable
 *   3. global booking URL set in the admin (site settings)
 *   4. global environment variable NEXT_PUBLIC_FRESHA_BOOKING_URL
 * Returns null when nothing is configured → UI shows a safe fallback state.
 */
export function resolveFreshaUrl(options: {
  serviceUrl?: string | null;
  serviceSlug?: string | null;
  settingsUrl?: string | null;
}): string | null {
  const candidates = [
    options.serviceUrl,
    options.serviceSlug ? ENV_SERVICE_LINKS[options.serviceSlug] : undefined,
    options.settingsUrl,
    publicEnv.fresha.global,
  ];
  return candidates.find(isOfficialFreshaUrl) ?? null;
}
