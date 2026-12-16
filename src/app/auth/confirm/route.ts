import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ALLOWED_TYPES: EmailOtpType[] = ["invite", "recovery", "magiclink", "email", "email_change"];

/**
 * Handles links from Supabase Auth emails (invitations and password resets).
 * Email templates must point to:
 *   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=<type>
 * Invites and recoveries continue to the "set a new password" page.
 * PKCE links (?code=…, from default templates in the same browser) are also
 * accepted; `next` may only point inside /admin.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  if (tokenHash && type && ALLOWED_TYPES.includes(type)) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) {
      const next = type === "invite" || type === "recovery" ? "/admin/reset-password" : "/admin";
      return NextResponse.redirect(new URL(next, origin));
    }
  }
  const code = searchParams.get("code");
  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const nextParam = searchParams.get("next") ?? "/admin";
      const next = /^\/admin(\/[\w-]+)*$/.test(nextParam) ? nextParam : "/admin";
      return NextResponse.redirect(new URL(next, origin));
    }
  }
  return NextResponse.redirect(new URL("/admin/login?error=link", origin));
}
