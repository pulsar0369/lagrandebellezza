import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { publicEnv } from "@/lib/env";
import { serverEnv } from "@/lib/env.server";

/**
 * Privileged client using the Supabase SECRET key. Bypasses RLS.
 * Server-only. Use exclusively for narrowly scoped operations:
 *   - public enquiry submission through the rate-limited submit_enquiry()
 *   - anonymous CTA click counting
 *   - owner-initiated user invitations (after an explicit owner check)
 *   - scheduled data-retention cleanup
 */
export function createSupabaseAdminClient() {
  if (!publicEnv.supabaseUrl || !serverEnv.supabaseSecretKey) return null;
  return createClient<Database>(publicEnv.supabaseUrl, serverEnv.supabaseSecretKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
