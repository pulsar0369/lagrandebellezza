import { NextResponse, type NextRequest } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { serverEnv } from "@/lib/env.server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * Daily data-retention job (scheduled in vercel.json). Deletes CLOSED
 * enquiries older than ENQUIRY_RETENTION_DAYS. Does nothing until that
 * period is explicitly configured. Vercel sends `Authorization: Bearer <CRON_SECRET>`.
 */
function authorised(request: NextRequest): boolean {
  const secret = serverEnv.cronSecret;
  const header = request.headers.get("authorization") ?? "";
  if (!secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(header);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function GET(request: NextRequest) {
  if (!authorised(request)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const days = serverEnv.enquiryRetentionDays;
  if (!days) return NextResponse.json({ skipped: "ENQUIRY_RETENTION_DAYS not configured" });
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ skipped: "Supabase not configured" });
  const { data, error } = await admin.rpc("purge_old_enquiries", { p_retention_days: days });
  if (error) return NextResponse.json({ error: "purge_failed" }, { status: 500 });
  return NextResponse.json({ deleted: data, retentionDays: days });
}
