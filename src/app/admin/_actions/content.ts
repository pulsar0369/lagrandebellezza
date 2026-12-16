"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { assertStaff, AuthorizationError } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getEntity, imageFields, type EntityDef } from "@/lib/admin/entities";
import { deleteImage, ImageValidationError, processImage, uploadImage } from "@/lib/admin/images";
import { dbErrorMessage, type FormState } from "@/lib/admin/form-state";
import { CONTENT_TAGS } from "@/lib/data/content-tags";
import { fieldErrors, formToObject } from "@/lib/validation/schemas";
import { z } from "zod";

type Row = Record<string, unknown>;

/** Some edits affect cached data owned by other tags (joins). */
function invalidate(entity: EntityDef) {
  updateTag(entity.tag);
  if (entity.table === "service_categories") updateTag(CONTENT_TAGS.gallery);
  if (entity.table === "services") updateTag(CONTENT_TAGS.gallery);
}

function failure(error: unknown): FormState {
  if (error instanceof AuthorizationError) return { status: "error", message: error.message };
  if (error instanceof ImageValidationError) return { status: "error", message: error.message };
  console.error("[admin] action failed", error instanceof Error ? error.message : error);
  return { status: "error", message: "Operazione non riuscita. Riprova." };
}

export async function saveEntity(entityKey: string, id: string | null, _prev: FormState, formData: FormData): Promise<FormState> {
  let createdId: string | null = null;
  const uploaded: string[] = [];
  try {
    const user = await assertStaff();
    const entity = getEntity(entityKey);
    if (!entity) return { status: "error", message: "Tipo di contenuto sconosciuto." };
    if (id !== null && !z.uuid().safeParse(id).success) return { status: "error", message: "Elemento non valido." };

    const parsed = entity.schema.safeParse(formToObject(formData));
    if (!parsed.success) return { status: "error", message: "Controlla i campi evidenziati.", fieldErrors: fieldErrors(parsed.error) };
    const values: Row = { ...(parsed.data as Row) };

    const supabase = await createSupabaseServerClient();
    let existing: Row | null = null;
    if (id) {
      const { data } = await supabase.from(entity.table).select("*").eq("id", id).maybeSingle();
      if (!data) return { status: "error", message: "Elemento non trovato." };
      existing = data as Row;
    }

    // Images: decode, validate, re-encode, upload.
    const replaced: string[] = [];
    for (const field of imageFields(entity)) {
      const file = formData.get(`${field.name}__file`);
      const remove = formData.get(`${field.name}__remove`) === "on";
      const current = (existing?.[field.name] as string | null | undefined) ?? null;
      if (file instanceof File && file.size > 0) {
        const image = await processImage(file);
        const ref = await uploadImage(supabase, entity.bucket, entity.key, image);
        uploaded.push(ref);
        values[field.name] = ref;
        if (field.dimsFields) {
          values[field.dimsFields[0]] = image.width;
          values[field.dimsFields[1]] = image.height;
        }
        if (current) replaced.push(current);
      } else if (remove && current) {
        values[field.name] = null;
        replaced.push(current);
      }
      const finalRef = field.name in values ? values[field.name] : current;
      if (field.required && !finalRef) {
        return { status: "error", message: "Carica l'immagine richiesta.", fieldErrors: { [field.name]: "Immagine obbligatoria." } };
      }
    }

    // Table-specific rules.
    if (entity.table === "testimonials") {
      delete values.genuine_confirmed;
      if (values.status === "published" && !existing?.approved_at) {
        values.approved_by = user.id;
        values.approved_at = new Date().toISOString();
      }
    }
    if (entity.table === "blog_posts" && !id) values.created_by = user.id;

    const query = id
      ? supabase.from(entity.table).update(values as never).eq("id", id).select("id").single()
      : supabase.from(entity.table).insert(values as never).select("id").single();
    const { data, error } = await query;
    if (error || !data) {
      await Promise.all(uploaded.map((ref) => deleteImage(supabase, ref)));
      const mapped = dbErrorMessage(error);
      return { status: "error", ...mapped };
    }
    await Promise.all(replaced.map((ref) => deleteImage(supabase, ref)));
    invalidate(entity);
    if (!id) createdId = (data as { id: string }).id;
    else return { status: "success", message: "Modifiche salvate." };
  } catch (error) {
    return failure(error);
  }
  redirect(`/admin/${entityKey}/${createdId}?created=1`);
}

export async function deleteEntity(entityKey: string, id: string): Promise<FormState> {
  try {
    await assertStaff();
    const entity = getEntity(entityKey);
    if (!entity || !z.uuid().safeParse(id).success) return { status: "error", message: "Richiesta non valida." };
    const supabase = await createSupabaseServerClient();
    const { data: row } = await supabase.from(entity.table).select("*").eq("id", id).maybeSingle();
    if (!row) return { status: "error", message: "Elemento non trovato." };
    const { error } = await supabase.from(entity.table).delete().eq("id", id);
    if (error) return { status: "error", ...dbErrorMessage(error) };
    await Promise.all(imageFields(entity).map((f) => deleteImage(supabase, (row as Row)[f.name] as string | null)));
    invalidate(entity);
  } catch (error) {
    return failure(error);
  }
  redirect(`/admin/${entityKey}?deleted=1`);
}

export async function setEntityStatus(entityKey: string, id: string, status: "draft" | "published" | "archived"): Promise<FormState> {
  try {
    const user = await assertStaff();
    const entity = getEntity(entityKey);
    if (!entity || !entity.list.hasStatus || !z.uuid().safeParse(id).success) return { status: "error", message: "Richiesta non valida." };
    if (!["draft", "published", "archived"].includes(status)) return { status: "error", message: "Stato non valido." };
    const supabase = await createSupabaseServerClient();
    const patch: Row = { status };
    if (entity.table === "blog_posts" && status === "published") {
      const { data } = await supabase.from("blog_posts").select("published_at").eq("id", id).maybeSingle();
      if (!data?.published_at) patch.published_at = new Date().toISOString();
    }
    if (entity.table === "testimonials" && status === "published") {
      patch.approved_by = user.id;
      patch.approved_at = new Date().toISOString();
    }
    const { error } = await supabase.from(entity.table).update(patch as never).eq("id", id);
    if (error) return { status: "error", ...dbErrorMessage(error) };
    invalidate(entity);
    return { status: "success", message: status === "published" ? "Pubblicato." : "Stato aggiornato." };
  } catch (error) {
    return failure(error);
  }
}

/** Moves an item one position up/down by renumbering display_order (10, 20, 30…). */
export async function moveEntity(entityKey: string, id: string, direction: "up" | "down"): Promise<FormState> {
  try {
    await assertStaff();
    const entity = getEntity(entityKey);
    if (!entity || entity.list.orderBy !== "display_order" || !z.uuid().safeParse(id).success) return { status: "error", message: "Richiesta non valida." };
    const supabase = await createSupabaseServerClient();
    const { data: rows, error } = await supabase.from(entity.table).select("id, display_order").order("display_order").order("created_at");
    if (error || !rows) return { status: "error", message: "Impossibile riordinare." };
    const list = rows as unknown as Array<{ id: string; display_order: number }>;
    const index = list.findIndex((r) => r.id === id);
    const target = direction === "up" ? index - 1 : index + 1;
    if (index < 0 || target < 0 || target >= list.length) return { status: "idle" } as FormState;
    [list[index], list[target]] = [list[target], list[index]];
    const updates = list
      .map((r, i) => ({ id: r.id, display_order: (i + 1) * 10, changed: r.display_order !== (i + 1) * 10 }))
      .filter((r) => r.changed);
    for (const u of updates) {
      const { error: e } = await supabase.from(entity.table).update({ display_order: u.display_order } as never).eq("id", u.id);
      if (e) return { status: "error", ...dbErrorMessage(e) };
    }
    invalidate(entity);
    return { status: "success", message: "Ordine aggiornato." };
  } catch (error) {
    return failure(error);
  }
}

/** Bulk upload: each call stores ONE image as a draft gallery item. */
export async function uploadGalleryDraft(formData: FormData): Promise<{ ok: true; id: string } | { ok: false; message: string }> {
  try {
    await assertStaff();
    const file = formData.get("file");
    if (!(file instanceof File)) return { ok: false, message: "Nessun file." };
    const title = String(formData.get("title") ?? "")
      .replace(/\.[a-z0-9]+$/i, "")
      .replace(/[_-]+/g, " ")
      .trim()
      .slice(0, 160);
    const categoryId = String(formData.get("category_id") ?? "");
    const supabase = await createSupabaseServerClient();
    const image = await processImage(file);
    const ref = await uploadImage(supabase, "gallery-images", "gallery", image);
    const { data, error } = await supabase
      .from("gallery_items")
      .insert({
        kind: "single",
        title: title || null,
        image_path: ref,
        image_alt: "",
        image_width: image.width,
        image_height: image.height,
        status: "draft",
        category_id: z.uuid().safeParse(categoryId).success ? categoryId : null,
      })
      .select("id")
      .single();
    if (error || !data) {
      await deleteImage(supabase, ref);
      return { ok: false, message: dbErrorMessage(error).message };
    }
    updateTag(CONTENT_TAGS.gallery);
    return { ok: true, id: data.id };
  } catch (error) {
    const f = failure(error);
    return { ok: false, message: f.status === "error" ? f.message : "Errore" };
  }
}
