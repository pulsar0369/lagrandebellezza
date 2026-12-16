"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { passwordSchema } from "@/lib/validation/schemas";
import { rateLimitKey } from "@/lib/security/request";
import { publicEnv } from "@/lib/env";
import type { FormState } from "@/lib/admin/form-state";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Email non valida")),
  password: z.string().min(1, "Inserisci la password").max(128),
  next: z.string().optional(),
});

/** Only allow redirects to admin paths (prevents open redirects). */
function safeNext(next: string | undefined): string {
  return next && /^\/admin(\/[\w\-/]*)?$/.test(next) ? next : "/admin";
}

async function rateLimited(scope: string, max: number): Promise<boolean> {
  const admin = createSupabaseAdminClient();
  if (!admin) return false;
  const { data } = await admin.rpc("check_rate_limit", { p_key: `${scope}:${await rateLimitKey(scope)}`, p_max: max, p_window_seconds: 900 });
  return data === false;
}

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", message: "Inserisci email e password." };
  if (await rateLimited("login", 10)) return { status: "error", message: "Troppi tentativi. Riprova tra 15 minuti." };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email: parsed.data.email, password: parsed.data.password });
  if (error || !data.user) return { status: "error", message: "Credenziali non valide." };

  const { data: profile } = await supabase.from("profiles").select("is_active").eq("id", data.user.id).maybeSingle();
  if (!profile?.is_active) {
    await supabase.auth.signOut();
    return { status: "error", message: "Questo account non ha accesso all'area riservata." };
  }
  redirect(safeNext(parsed.data.next));
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = z.object({ email: z.string().trim().toLowerCase().pipe(z.email()) }).safeParse(Object.fromEntries(formData));
  const generic: FormState = {
    status: "success",
    message: "Se l'indirizzo è associato a un account, riceverai un'email con le istruzioni.",
  };
  if (!parsed.success) return { status: "error", message: "Email non valida." };
  if (await rateLimited("reset", 5)) return generic;
  const supabase = await createSupabaseServerClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, { redirectTo: `${publicEnv.siteUrl}/auth/confirm?next=/admin/reset-password` });
  // Always the same answer: do not reveal whether an account exists.
  return generic;
}

export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = z
    .object({ password: passwordSchema, confirm: z.string() })
    .refine((v) => v.password === v.confirm, { message: "Le password non coincidono", path: ["confirm"] })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { status: "error", message: first?.message ?? "Password non valida.", fieldErrors: { [String(first?.path[0] ?? "password")]: first?.message ?? "" } };
  }
  const supabase = await createSupabaseServerClient();
  const { data: claims } = await supabase.auth.getUser();
  if (!claims.user) return { status: "error", message: "Sessione scaduta. Richiedi un nuovo link." };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { status: "error", message: error.message.includes("weak") ? "Password troppo debole." : "Aggiornamento non riuscito." };
  redirect("/admin?password=updated");
}
