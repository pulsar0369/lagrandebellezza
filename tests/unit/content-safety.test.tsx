import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Markdown } from "@/components/ui/markdown";
import { looksLikeSpam } from "@/lib/enquiries/submit";
import { parseConsent } from "@/lib/analytics/consent";
import { parseImageRef } from "@/lib/storage";

describe("Markdown renderer", () => {
  it("never renders raw HTML", () => {
    const html = renderToStaticMarkup(<Markdown source={'Ciao <script>alert(1)</script> <img src=x onerror="x()">'} />);
    expect(html).not.toContain("<script");
    expect(html).not.toContain("<img");
  });
  it("drops javascript: links but keeps the text", () => {
    const html = renderToStaticMarkup(<Markdown source="[clicca](javascript:alert(1))" />);
    expect(html).not.toContain("javascript:");
    expect(html).toContain("clicca");
  });
  it("renders safe formatting and external links with rel", () => {
    const html = renderToStaticMarkup(<Markdown source={"## Titolo\n\n**forte** e [Fresha](https://www.fresha.com/x)"} />);
    expect(html).toContain("<h2");
    expect(html).toContain("<strong>forte</strong>");
    expect(html).toContain('rel="noopener noreferrer"');
  });
});

describe("looksLikeSpam", () => {
  it("flags link-stuffed messages", () => {
    expect(looksLikeSpam("buy http://a.example http://b.example http://c.example now")).toBe(true);
  });
  it("lets a normal enquiry through", () => {
    expect(looksLikeSpam("Buongiorno, vorrei un appuntamento per un taglio sabato mattina.")).toBe(false);
  });
});

describe("parseConsent", () => {
  it("defaults to no consent for missing or malformed cookies", () => {
    expect(parseConsent(undefined)).toBeNull();
    expect(parseConsent("not-json")).toBeNull();
    expect(parseConsent(encodeURIComponent(JSON.stringify({ version: 999, analytics: true })))).toBeNull();
  });
  it("reads a valid decision", () => {
    const raw = encodeURIComponent(JSON.stringify({ version: 1, analytics: false, decidedAt: "x" }));
    expect(parseConsent(raw)?.analytics).toBe(false);
  });
});

describe("parseImageRef", () => {
  it("only accepts known buckets and safe paths", () => {
    expect(parseImageRef("gallery-images/2026/01/a.webp")).toEqual({ bucket: "gallery-images", path: "2026/01/a.webp" });
    expect(parseImageRef("private/x.webp")).toBeNull();
    expect(parseImageRef("gallery-images/../x")).toBeNull();
  });
});
