"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assertOwner, AuthorizationError } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { dbErrorMessage, type FormState } from "@/lib/admin/form-state";
import { fieldErrors, formToObject, inviteUserSchema } from "@/lib/validation/schemas";
import { publicEnv } from "@/lib/env";

function failure(error: unknown): FormState {
  if (error instanceof AuthorizationError) return { status: "error", message: error.message };
  console.error("[users] action failed", error instanceof Error ? error.message : error);
  return { status: "error", message: "Operazione non riuscita." };
}

/**
 * Owner-only. Sends a Supabase invitation email; the invitee sets their own
 * password through /auth/confirm → /admin/reset-password. No public sign-up.
 */
export async function inviteUser(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    await assertOwner();
    const parsed = inviteUserSchema.safeParse(formToObject(formData));
    if (!parsed.success) return { status: "error", message: "Controlla i campi.", fieldErrors: fieldErrors(parsed.error) };
    const admin = createSupabaseAdminClient();
    if (!admin) return { status: "error", message: "SUPABASE_SECRET_KEY non configurata: impossibile invitare utenti." };

    const { email, full_name, role } = parsed.data;
    const { data: invited, error } = await admin.auth.admin.inviteUserByEmail(email, {
      redirectTo: `${publicEnv.siteUrl}/auth/confirm`,
      data: { full_name },
    });
    if (error || !invited.user) {
      const exists = error?.message?.toLowerCase().includes("already");
      return { status: "error", message: exists ? "Esiste già un account con questa email." : "Invio dell'invito non riuscito." };
    }
    const { error: profileError } = await admin.from("profiles").insert({ id: invited.user.id, email, full_name, role, is_active: true });
    if (profileError) {
      await admin.auth.admin.deleteUser(invited.user.id);
      return { status: "error", ...dbErrorMessage(profileError) };
    }
    revalidatePath("/admin/users");
    return { status: "success", message: `Invito inviato a ${email}.` };
  } catch (error) {
    return failure(error);
  }
}

export async function updateUser(id: string, patch: { role?: "owner" | "editor"; is_active?: boolean }): Promise<FormState> {
  try {
    const me = await assertOwner();
    if (!z.uuid().safeParse(id).success) return { status: "error", message: "Utente non valido." };
    if (id === me.id && (patch.role === "editor" || patch.is_active === false)) {
      return { status: "error", message: "Non puoi ridurre i permessi del tuo stesso account." };
    }
    const clean = z.object({ role: z.enum(["owner", "editor"]).optional(), is_active: z.boolean().optional() }).parse(patch);
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("profiles").update(clean).eq("id", id);
    if (error) return { status: "error", ...dbErrorMessage(error) };
    revalidatePath("/admin/users");
    return { status: "success", message: "Utente aggiornato." };
  } catch (error) {
    return failure(error);
  }
}

export async function removeUser(id: string): Promise<FormState> {
  try {
    const me = await assertOwner();
    if (!z.uuid().safeParse(id).success || id === me.id) return { status: "error", message: "Operazione non consentita." };
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("profiles").delete().eq("id", id);
    if (error) return { status: "error", ...dbErrorMessage(error) };
    const admin = createSupabaseAdminClient();
    await admin?.auth.admin.deleteUser(id);
    revalidatePath("/admin/users");
    return { status: "success", message: "Utente rimosso." };
  } catch (error) {
    return failure(error);
  }
}
