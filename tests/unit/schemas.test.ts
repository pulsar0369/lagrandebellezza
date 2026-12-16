import { describe, expect, it } from "vitest";
import {
  enquirySchema,
  freshaUrlField,
  galleryItemSchema,
  passwordSchema,
  serviceSchema,
  slugify,
  testimonialSchema,
} from "@/lib/validation/schemas";

const validEnquiry = {
  name: "Maria Rossi",
  email: "  Maria@Example.com ",
  phone: "+39 02 1234567",
  category: "colour",
  message: "Vorrei informazioni sul balayage.",
  privacy: "on",
  company: "",
  startedAt: String(Date.now() - 10_000),
};

describe("enquirySchema", () => {
  it("accepts a valid enquiry and normalises the email", () => {
    const r = enquirySchema.parse(validEnquiry);
    expect(r.email).toBe("maria@example.com");
    expect(r.marketing).toBe(false);
  });
  it("requires the privacy acknowledgement", () => {
    expect(enquirySchema.safeParse({ ...validEnquiry, privacy: undefined }).success).toBe(false);
  });
  it("treats marketing consent as separate and opt-in", () => {
    expect(enquirySchema.parse({ ...validEnquiry, marketing: "on" }).marketing).toBe(true);
  });
  it("rejects a filled honeypot", () => {
    expect(enquirySchema.safeParse({ ...validEnquiry, company: "ACME" }).success).toBe(false);
  });
  it("rejects invalid email, phone and too-short messages", () => {
    expect(enquirySchema.safeParse({ ...validEnquiry, email: "nope" }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...validEnquiry, phone: "abc" }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...validEnquiry, message: "ciao" }).success).toBe(false);
  });
});

describe("slugify", () => {
  it("produces url-safe Italian slugs", () => {
    expect(slugify("Colore & Balayage")).toBe("colore-e-balayage");
    expect(slugify("Più luminosità, così è!")).toBe("piu-luminosita-cosi-e");
  });
});

describe("freshaUrlField", () => {
  it("allows empty and official links only", () => {
    expect(freshaUrlField.parse("")).toBeNull();
    expect(freshaUrlField.parse("https://www.fresha.com/a/x")).toBe("https://www.fresha.com/a/x");
    expect(freshaUrlField.safeParse("https://example.com").success).toBe(false);
  });
});

describe("serviceSchema", () => {
  it("leaves the price empty when not provided (never invents a price)", () => {
    const r = serviceSchema.parse({ name: "Taglio", slug: "taglio", status: "draft", price_from: "", duration_minutes: "" });
    expect(r.price_from).toBeNull();
  });
  it("parses Italian decimal commas", () => {
    const r = serviceSchema.parse({ name: "Taglio", slug: "taglio", status: "draft", price_from: "45,50", duration_minutes: "60" });
    expect(r.price_from).toBe(45.5);
  });
});

describe("galleryItemSchema", () => {
  it("refuses to publish without confirmed consent", () => {
    const r = galleryItemSchema.safeParse({
      kind: "single",
      status: "published",
      image_path: "gallery-images/x.webp",
      image_alt: "Balayage",
    });
    expect(r.success).toBe(false);
  });
});

describe("testimonialSchema", () => {
  it("refuses to publish a review not confirmed as genuine", () => {
    const r = testimonialSchema.safeParse({ display_name: "Giulia R.", body: "Bellissima esperienza", status: "published", source: "google" });
    expect(r.success).toBe(false);
  });
});

describe("passwordSchema", () => {
  it("enforces length and character classes", () => {
    expect(passwordSchema.safeParse("short1A").success).toBe(false);
    expect(passwordSchema.safeParse("alllowercase123").success).toBe(false);
    expect(passwordSchema.safeParse("Abcdefghij1").success).toBe(true);
  });
});
