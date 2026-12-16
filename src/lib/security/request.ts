import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { serverEnv } from "@/lib/env.server";

/** Client IP from the platform proxy headers (Vercel sets x-forwarded-for). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

/**
 * Salted, truncated hash used only as a rate-limit key. The raw IP address is
 * never stored. Rotating RATE_LIMIT_SALT resets all counters.
 */
export async function rateLimitKey(scope: string): Promise<string> {
  const ip = await clientIp();
  // Fallback keeps the hash non-guessable if RATE_LIMIT_SALT is forgotten:
  // derive it from the server secret (never from a value in the repository).
  const salt =
    serverEnv.rateLimitSalt ??
    (serverEnv.supabaseSecretKey ? createHash("sha256").update(`lgb-rl:${serverEnv.supabaseSecretKey}`).digest("hex") : "lgb-dev-salt");
  return createHash("sha256").update(`${scope}:${salt}:${ip}`).digest("hex").slice(0, 32);
}
