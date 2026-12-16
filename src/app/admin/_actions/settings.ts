"use server";

import { updateTag } from "next/cache";
import { assertOwner, assertStaff, AuthorizationError } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { deleteImage, ImageValidationError, processImage, uploadImage } from "@/lib/admin/images";
import { dbErrorMessage, type FormState } from "@/lib/admin/form-state";
import { CONTENT_TAGS } from "@/lib/data/content-tags";
import { fieldErrors, formToObject, settingsBusinessSchema, settingsContentSchema } from "@/lib/validation/schemas";

const CONTENT_IMAGES = ["hero_image_path", "manifesto_image_path", "philosophy_image_path", "about_image_path", "og_image_path"] as const;
const BUSINESS_IMAGES = ["logo_path"] as const;

async function applyImages(formData: FormData, names: readonly string[], values: Record<string, unknown>, current: Record<string, unknown>) {
  const supabase = await createSupabaseServerClient();
  const replaced: string[] = [];
  const uploaded: string[] = [];
  for (const name of names) {
    const file = formData.get(`${name}__file`);
    const remove = formData.get(`${name}__remove`) === "on";
    const existing = (current[name] as string | null) ?? null;
    if (file instanceof File && file.size > 0) {
      const image = await processImage(file, { minDimension: name === "logo_path" ? 64 : 400 });
      const ref = await uploadImage(supabase, "site-assets", "settings", image);
      uploaded.push(ref);
      values[name] = ref;
      if (existing) replaced.push(existing);
    } else if (remove && existing) {
      values[name] = null;
      replaced.push(existing);
    }
  }
  return { supabase, replaced, uploaded };
}

async function save(kind: "content" | "business", formData: FormData): Promise<FormState> {
  try {
    if (kind === "business") await assertOwner();
    else await assertStaff();
    const schema = kind === "business" ? settingsBusinessSchema : settingsContentSchema;
    const parsed = schema.safeParse(formToObject(formData));
    if (!parsed.success) return { status: "error", message: "Controlla i campi evidenziati.", fieldErrors: fieldErrors(parsed.error) };
    const values: Record<string, unknown> = { ...parsed.data };
    if (kind === "business") {
      values.opening_hours = values.opening_hours_json;
      delete values.opening_hours_json;
    }
    const supabaseRead = await createSupabaseServerClient();
    const { data: current } = await supabaseRead.from("site_settings").select("*").eq("id", 1).single();
    const { supabase, replaced, uploaded } = await applyImages(formData, kind === "business" ? BUSINESS_IMAGES : CONTENT_IMAGES, values, current ?? {});
    for (const alt of ["hero_image_alt", "manifesto_image_alt", "philosophy_image_alt", "about_image_alt"]) {
      if (kind === "content" && !(alt in values)) values[alt] = null;
    }
    if (kind === "business") values.logo_alt = values.salon_name;
    const { error } = await supabase.from("site_settings").update(values as never).eq("id", 1);
    if (error) {
      await Promise.all(uploaded.map((r) => deleteImage(supabase, r)));
      return { status: "error", ...dbErrorMessage(error) };
    }
    await Promise.all(replaced.map((r) => deleteImage(supabase, r)));
    updateTag(CONTENT_TAGS.settings);
    return { status: "success", message: "Impostazioni salvate." };
  } catch (error) {
    if (error instanceof AuthorizationError || error instanceof ImageValidationError) return { status: "error", message: error.message };
    console.error("[settings] save failed", error instanceof Error ? error.message : error);
    return { status: "error", message: "Salvataggio non riuscito." };
  }
}

export async function saveContentSettings(_prev: FormState, formData: FormData) {
  return save("content", formData);
}

export async function saveBusinessSettings(_prev: FormState, formData: FormData) {
  return save("business", formData);
}
