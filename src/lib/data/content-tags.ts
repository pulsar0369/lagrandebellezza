/** Cache tags shared by public reads (use cache) and admin mutations (updateTag). */
export const CONTENT_TAGS = {
  settings: "settings",
  services: "services",
  gallery: "gallery",
  team: "team",
  testimonials: "testimonials",
  journal: "journal",
  instagram: "instagram",
  promotions: "promotions",
} as const;
