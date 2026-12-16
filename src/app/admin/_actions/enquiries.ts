"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assertStaff, AuthorizationError } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { dbErrorMessage, type FormState } from "@/lib/admin/form-state";
import { enquiryUpdateSchema, fieldErrors, formToObject } from "@/lib/validation/schemas";

export async function updateEnquiry(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    await assertStaff();
    const parsed = enquiryUpdateSchema.safeParse(formToObject(formData));
    if (!parsed.success) return { status: "error", message: "Dati non validi.", fieldErrors: fieldErrors(parsed.error) };
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("enquiries")
      .update({ status: parsed.data.status, internal_notes: parsed.data.internal_notes })
      .eq("id", parsed.data.id);
    if (error) return { status: "error", ...dbErrorMessage(error) };
    revalidatePath("/admin/enquiries");
    return { status: "success", message: "Richiesta aggiornata." };
  } catch (error) {
    if (error instanceof AuthorizationError) return { status: "error", message: error.message };
    return { status: "error", message: "Aggiornamento non riuscito." };
  }
}

export async function setEnquiryStatus(id: string, status: "new" | "in_progress" | "contacted" | "closed"): Promise<FormState> {
  try {
    await assertStaff();
    if (!z.uuid().safeParse(id).success) return { status: "error", message: "Richiesta non valida." };
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("enquiries").update({ status }).eq("id", id);
    if (error) return { status: "error", ...dbErrorMessage(error) };
    revalidatePath("/admin/enquiries");
    return { status: "success", message: "Stato aggiornato." };
  } catch (error) {
    if (error instanceof AuthorizationError) return { status: "error", message: error.message };
    return { status: "error", message: "Aggiornamento non riuscito." };
  }
}

export async function deleteEnquiry(id: string): Promise<FormState> {
  try {
    await assertStaff();
    if (!z.uuid().safeParse(id).success) return { status: "error", message: "Richiesta non valida." };
    const supabase = await createSupabaseServerClient();
    const { error, count } = await supabase.from("enquiries").delete({ count: "exact" }).eq("id", id);
    if (error) return { status: "error", ...dbErrorMessage(error) };
    if (!count) return { status: "error", message: "Richiesta non trovata." };
  } catch (error) {
    if (error instanceof AuthorizationError) return { status: "error", message: error.message };
    return { status: "error", message: "Eliminazione non riuscita." };
  }
  redirect("/admin/enquiries?deleted=1");
}
