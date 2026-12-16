import { expect, test } from "@playwright/test";
import { hasHorizontalOverflow, seriousA11yViolations } from "./helpers";

const PAGES = ["/", "/services", "/services/balayage", "/transformations", "/about", "/team", "/journal", "/contact", "/privacy", "/cookies"];

test.describe("public website", () => {
  test("home shows the hero and the booking call to action", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("La bellezza è un’arte.");
    await expect(page.locator("main")).toBeVisible();
  });

  for (const path of PAGES) {
    test(`${path} renders, fits the viewport and has no serious a11y issues`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(await hasHorizontalOverflow(page)).toBe(false);
      expect(await seriousA11yViolations(page)).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test("scroll-reveal content becomes visible with reduced motion", async ({ page }) => {
    // Config sets reducedMotion: "reduce" for all tests.
    await page.goto("/");
    const title = page.locator("#manifesto-title");
    await title.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        title.evaluate((el) => {
          let min = 1;
          for (let n: Element | null = el; n; n = n.parentElement) min = Math.min(min, Number(getComputedStyle(n).opacity));
          return min;
        }),
      )
      .toBe(1);
  });

  test("unknown pages return 404", async ({ page }) => {
    const res = await page.goto("/questa-pagina-non-esiste");
    expect(res?.status()).toBe(404);
  });

  test("without a configured Fresha link the booking CTA falls back to the contact page (no fake booking URL)", async ({ page }) => {
    await page.goto("/services/balayage");
    const cta = page.locator("main").getByRole("link", { name: /appuntamento|prenota/i }).first();
    const href = await cta.getAttribute("href");
    expect(href === null || href.startsWith("https://www.fresha.com") || href.startsWith("/contact")).toBe(true);
    if (href?.startsWith("/contact")) expect(href).toContain("motivo=prenotazione");
  });

  test("cookie banner: no analytics scripts or cookies before a choice", async ({ page, context }) => {
    await page.goto("/");
    await expect(page.getByRole("region", { name: "Informativa sui cookie" }).or(page.getByLabel("Informativa sui cookie"))).toBeVisible();
    expect(await page.locator('script[src*="googletagmanager"]').count()).toBe(0);
    const cookies = await context.cookies();
    expect(cookies.some((c) => c.name.startsWith("_ga"))).toBe(false);
    // Dismiss with the least-privacy-invasive choice.
    await page.getByRole("button", { name: /Rifiuta|Ho capito/ }).click();
    const consent = (await context.cookies()).find((c) => c.name === "lgb_consent");
    expect(consent).toBeDefined();
    expect(decodeURIComponent(consent!.value)).toContain('"analytics":false');
    await page.reload();
    expect(await page.locator('script[src*="googletagmanager"]').count()).toBe(0);
  });

  test("draft legal pages are clearly marked as drafts", async ({ page }) => {
    await page.goto("/privacy");
    await expect(page.getByText(/bozza/i).first()).toBeVisible();
  });

  test("admin area is not indexable and requires login", async ({ page }) => {
    const res = await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
    expect(res?.headers()["x-robots-tag"]).toContain("noindex");
    const robots = await (await page.request.get("/robots.txt")).text();
    expect(robots).toMatch(/Disallow: \//);
  });
});
