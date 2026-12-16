import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import type { Database } from "@/types/database";
import { publicEnv } from "@/lib/env";

/**
 * Request-scoped client that acts as the signed-in user (RLS applies).
 * Reads cookies, so it must only be used at request time (behind Suspense,
 * in Server Actions or Route Handlers) — never inside `use cache`.
 */
export async function createSupabaseServerClient() {
  if (!publicEnv.supabaseUrl || !publicEnv.supabasePublishableKey) {
    throw new Error("Supabase is not configured (NEXT_PUBLIC_SUPABASE_URL / publishable key missing).");
  }
  // supabase-js reads the clock (session expiry) synchronously; mark this as
  // request-time work so prerendering never evaluates it.
  await connection();
  const cookieStore = await cookies();
  return createServerClient<Database>(publicEnv.supabaseUrl, publicEnv.supabasePublishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component: the proxy refreshes sessions instead.
        }
      },
    },
  });
}
