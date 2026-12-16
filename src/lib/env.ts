/**
 * Central, typed access to environment configuration.
 *
 * NEXT_PUBLIC_* values are inlined into client bundles: never put secrets there.
 * Server-only secrets are read in `env.server.ts` (guarded by `server-only`).
 */

function clean(value: string | undefined): string | undefined {
  const v = value?.trim();
  return v ? v : undefined;
}

export const publicEnv = {
  siteUrl: (clean(process.env.NEXT_PUBLIC_SITE_URL) ?? "http://localhost:3000").replace(/\/$/, ""),
  supabaseUrl: clean(process.env.NEXT_PUBLIC_SUPABASE_URL),
  // New Supabase key format (sb_publishable_…) preferred; legacy anon JWT accepted.
  supabasePublishableKey:
    clean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) ?? clean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  gaMeasurementId: clean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID),
  fresha: {
    global: clean(process.env.NEXT_PUBLIC_FRESHA_BOOKING_URL),
    balayage: clean(process.env.NEXT_PUBLIC_FRESHA_BALAYAGE_URL),
    haircut: clean(process.env.NEXT_PUBLIC_FRESHA_HAIRCUT_URL),
    treatments: clean(process.env.NEXT_PUBLIC_FRESHA_TREATMENTS_URL),
  },
} as const;

export const isSupabaseConfigured = Boolean(publicEnv.supabaseUrl && publicEnv.supabasePublishableKey);
