import { describe, expect, it } from "vitest";
import { isOfficialFreshaUrl, resolveFreshaUrl } from "@/lib/booking/fresha";

describe("isOfficialFreshaUrl", () => {
  it("accepts https fresha.com links and subdomains", () => {
    expect(isOfficialFreshaUrl("https://www.fresha.com/a/salon-arese-123")).toBe(true);
    expect(isOfficialFreshaUrl("https://fresha.com/book-now/x")).toBe(true);
  });
  it("rejects lookalike domains, http and garbage", () => {
    for (const bad of [
      "http://www.fresha.com/a/x",
      "https://fresha.com.evil.example/x",
      "https://notfresha.com/x",
      "javascript:alert(1)",
      "fresha.com/x",
      "",
      null,
      undefined,
    ]) {
      expect(isOfficialFreshaUrl(bad)).toBe(false);
    }
  });
});

describe("resolveFreshaUrl", () => {
  it("prefers the service URL, then the settings URL", () => {
    expect(
      resolveFreshaUrl({ serviceUrl: "https://www.fresha.com/service", settingsUrl: "https://www.fresha.com/global" }),
    ).toBe("https://www.fresha.com/service");
    expect(resolveFreshaUrl({ serviceUrl: null, settingsUrl: "https://www.fresha.com/global" })).toBe(
      "https://www.fresha.com/global",
    );
  });
  it("skips non-official URLs instead of linking to them", () => {
    expect(resolveFreshaUrl({ serviceUrl: "https://evil.example", settingsUrl: "https://www.fresha.com/g" })).toBe(
      "https://www.fresha.com/g",
    );
  });
  it("returns null when nothing is configured (UI shows the fallback)", () => {
    // Test env has no NEXT_PUBLIC_FRESHA_* variables.
    expect(resolveFreshaUrl({})).toBeNull();
  });
});
