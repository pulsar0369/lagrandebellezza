import { expect, test } from "@playwright/test";
import { authState } from "./helpers";

test.describe("contact form", () => {
  test("shows validation errors and does not submit an empty form", async ({ page }) => {
    await page.goto("/contact");
    await page.getByRole("button", { name: /invia/i }).click();
    await expect(page.locator("[data-field-error], [aria-invalid=true]").first()).toBeVisible();
    await expect(page.getByTestId("enquiry-success")).toHaveCount(0);
  });

  test("a visitor can send an enquiry", async ({ page }) => {
    await page.goto("/contact");
    await page.getByLabel(/Nome e cognome/).fill("Cliente Prova E2E");
    await page.getByLabel(/^Email/).fill("cliente-e2e@example.test");
    await page.getByLabel(/^Messaggio/).fill("Vorrei informazioni su un trattamento per capelli secchi. (test automatico)");
    await page.locator('input[name="privacy"]').check();
    // Anti-spam requires a human-like fill time.
    await page.waitForTimeout(2800);
    await page.getByRole("button", { name: /invia/i }).click();
    await expect(page.getByTestId("enquiry-success")).toBeVisible({ timeout: 15_000 });
  });
});

test.describe("enquiry handling in the admin", () => {
  test.use({ storageState: authState("owner") });

  test("staff see the enquiry and can update its status", async ({ page }) => {
    await page.goto("/admin/enquiries");
    await page.getByRole("link", { name: /Cliente Prova E2E/ }).first().click();
    await expect(page.getByText("cliente-e2e@example.test").first()).toBeVisible();
    await page.getByLabel("Stato").selectOption("contacted");
    await page.getByLabel("Note interne").fill("Richiamata (test automatico).");
    await page.getByRole("button", { name: "Salva", exact: true }).click();
    await expect(page.getByText(/salvat|aggiornat/i).first()).toBeVisible();
  });
});
