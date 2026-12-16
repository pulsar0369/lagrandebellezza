import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { publicEnv } from "@/lib/env";

/**
 * Cookie-less anonymous client for reading PUBLISHED content.
 * Safe inside `use cache` scopes: it carries no user identity, so RLS only
 * ever returns what any visitor is allowed to see.
 */
export function createSupabasePublicClient() {
  if (!publicEnv.supabaseUrl || !publicEnv.supabasePublishableKey) return null;
  return createClient<Database>(publicEnv.supabaseUrl, publicEnv.supabasePublishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
