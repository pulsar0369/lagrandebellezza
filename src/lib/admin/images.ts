import "server-only";
import { randomUUID } from "node:crypto";
import sharp, { type Metadata as SharpMetadata } from "sharp";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { parseImageRef, type StorageBucket } from "@/lib/storage";

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const MIN_DIMENSION = 400;
export const MAX_DIMENSION = 12000;
export const OUTPUT_MAX_EDGE = 2560;
const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp", "avif", "heif"]);

export class ImageValidationError extends Error {}

export type ProcessedImage = { buffer: Buffer; width: number; height: number };

/**
 * Validates an uploaded image by decoding it (never trusting the declared MIME
 * type or extension), then re-encodes it to WebP. Re-encoding strips EXIF/GPS
 * metadata (important for client privacy) and neutralises malformed payloads.
 */
export async function processImage(file: File, opts: { minDimension?: number } = {}): Promise<ProcessedImage> {
  if (file.size === 0) throw new ImageValidationError("File vuoto.");
  if (file.size > MAX_UPLOAD_BYTES) throw new ImageValidationError("Immagine troppo pesante (max 4 MB dopo la compressione).");
  const input = Buffer.from(await file.arrayBuffer());
  let meta: SharpMetadata;
  try {
    meta = await sharp(input, { limitInputPixels: MAX_DIMENSION * MAX_DIMENSION }).metadata();
  } catch {
    throw new ImageValidationError("Il file non è un'immagine valida.");
  }
  if (!meta.format || !ALLOWED_FORMATS.has(meta.format)) {
    throw new ImageValidationError("Formato non supportato. Usa JPG, PNG, WebP o AVIF.");
  }
  const min = opts.minDimension ?? MIN_DIMENSION;
  if (!meta.width || !meta.height || meta.width < min || meta.height < min) {
    throw new ImageValidationError(`Immagine troppo piccola: minimo ${min}×${min} pixel.`);
  }
  if (meta.width > MAX_DIMENSION || meta.height > MAX_DIMENSION) {
    throw new ImageValidationError("Immagine troppo grande in pixel.");
  }
  const { data, info } = await sharp(input)
    .rotate() // apply EXIF orientation before metadata is dropped
    .resize({ width: OUTPUT_MAX_EDGE, height: OUTPUT_MAX_EDGE, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 86, effort: 4 })
    .toBuffer({ resolveWithObject: true });
  return { buffer: data, width: info.width, height: info.height };
}

/** Uploads with the signed-in staff member's client (storage RLS applies). */
export async function uploadImage(
  supabase: SupabaseClient<Database>,
  bucket: StorageBucket,
  folder: string,
  image: ProcessedImage,
): Promise<string> {
  const now = new Date();
  const path = `${folder}/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.webp`;
  const { error } = await supabase.storage.from(bucket).upload(path, image.buffer, {
    contentType: "image/webp",
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw new Error(`Caricamento non riuscito: ${error.message}`);
  return `${bucket}/${path}`;
}

export async function deleteImage(supabase: SupabaseClient<Database>, ref: string | null | undefined) {
  if (!ref) return;
  const parsed = parseImageRef(ref);
  if (!parsed) return;
  await supabase.storage.from(parsed.bucket).remove([parsed.path]);
}
