import type { GalleryItem } from "@/lib/data/public";

export type GalleryEntry = {
  id: string;
  kind: "single" | "before_after";
  title: string | null;
  description: string | null;
  imagePath: string;
  imageAlt: string;
  beforePath: string | null;
  beforeAlt: string | null;
  categorySlug: string | null;
  categoryName: string | null;
  width: number | null;
  height: number | null;
};

export function toGalleryEntries(rows: GalleryItem[]): GalleryEntry[] {
  return rows.map((r) => ({
    id: r.id,
    kind: r.kind,
    title: r.title,
    description: r.description,
    imagePath: r.image_path,
    imageAlt: r.image_alt,
    beforePath: r.before_image_path,
    beforeAlt: r.before_image_alt,
    categorySlug: r.category?.slug ?? null,
    categoryName: r.category?.name ?? null,
    width: r.image_width,
    height: r.image_height,
  }));
}
