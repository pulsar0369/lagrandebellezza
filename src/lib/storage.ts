import { publicEnv } from "@/lib/env";

export const STORAGE_BUCKETS = ["site-assets", "service-images", "gallery-images", "team-images", "blog-images"] as const;
export type StorageBucket = (typeof STORAGE_BUCKETS)[number];

/**
 * Image references are stored as "<bucket>/<object path>".
 * Returns the public URL, or null if no image / Supabase not configured.
 */
export function publicImageUrl(ref: string | null | undefined): string | null {
  if (!ref || !publicEnv.supabaseUrl) return null;
  const parsed = parseImageRef(ref);
  if (!parsed) return null;
  return `${publicEnv.supabaseUrl}/storage/v1/object/public/${parsed.bucket}/${parsed.path.split("/").map(encodeURIComponent).join("/")}`;
}

/** Splits a stored reference; rejects unknown buckets and unsafe path segments. */
export function parseImageRef(ref: string): { bucket: StorageBucket; path: string } | null {
  const [bucket, ...rest] = ref.split("/");
  if (!STORAGE_BUCKETS.includes(bucket as StorageBucket) || rest.length === 0) return null;
  if (rest.some((segment) => segment === "" || segment === "." || segment === "..")) return null;
  return { bucket: bucket as StorageBucket, path: rest.join("/") };
}
