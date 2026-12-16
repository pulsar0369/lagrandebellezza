import { NextResponse, type NextRequest } from "next/server";
import { ctaClickSchema } from "@/lib/validation/schemas";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { rateLimitKey } from "@/lib/security/request";
import { publicEnv } from "@/lib/env";

/**
 * Anonymous booking-CTA click counter. Stores only (day, source, target, count):
 * no cookies, IPs or identifiers. Counts are CLICKS on the Fresha button —
 * not completed bookings, which only Fresha knows.
 */
export async function POST(request: NextRequest) {
  // Same-origin only (sendBeacon from our pages).
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(publicEnv.siteUrl).origin && origin !== request.nextUrl.origin) {
    return new NextResponse(null, { status: 403 });
  }
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > 1024) return new NextResponse(null, { status: 413 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const parsed = ctaClickSchema.safeParse(body);
  if (!parsed.success) return new NextResponse(null, { status: 400 });

  const admin = createSupabaseAdminClient();
  if (!admin) return new NextResponse(null, { status: 204 });

  const { data: allowed } = await admin.rpc("check_rate_limit", { p_key: `cta:${await rateLimitKey("cta")}`, p_max: 60, p_window_seconds: 3600 });
  if (allowed) {
    await admin.rpc("record_cta_click", { p_source: parsed.data.source, p_target: parsed.data.target });
  }
  return new NextResponse(null, { status: 204 });
}
