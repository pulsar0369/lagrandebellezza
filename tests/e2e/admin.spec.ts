import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { authState, login, TMP } from "./helpers";

const stamp = Date.now().toString(36);
const photo = path.join(TMP, "test-photo.jpg");

async function save(page: Page, label: RegExp | string) {
  await page.getByRole("button", { name: label }).click();
}

test.describe("admin: authentication", () => {
  test("rejects wrong credentials with a generic message", async ({ page }) => {
    await page.goto("/admin/login");
    await page.fill("#email", "e2e-owner@example.test");
    await page.fill("#password", "WrongPassword123");
    await page.click("button[type=submit]");
    await expect(page.getByRole("alert").or(page.getByText(/non valid|errat/i)).first()).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("there is no public sign-up page", async ({ browser }) => {
    const context = await browser.newContext({ storageState: authState("owner") });
    const page = await context.newPage();
    // Streaming pages start with 200; unknown routes stream the not-found UI with noindex.
    await page.goto("/admin/signup");
    await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
    await expect(page.locator('input[type="password"]')).toHaveCount(0);
    await page.goto("/admin/login");
    await expect(page.getByText(/registrati|crea un account/i)).toHaveCount(0);
    await context.close();
  });

  test("staff can sign in and out", async ({ page }) => {
    await login(page, "session");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.getByRole("button", { name: /esci/i }).click();
    await page.waitForURL(/\/admin\/login/);
    await page.goto("/admin/services");
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});

test.describe("admin: content management (owner)", () => {
  test.use({ storageState: authState("owner") });

  test("create a published service and see it on the website", async ({ page }) => {
    const name = `Servizio prova ${stamp}`;
    await page.goto("/admin/services/new");
    await page.getByLabel("Nome del servizio").fill(name);
    await page.getByLabel("Descrizione breve").fill("Descrizione creata da un test automatico.");
    await page.locator('select[name="status"]').selectOption("published");
    await save(page, /Crea servizio/);
    await page.waitForURL(/\/admin\/services\/[0-9a-f-]{36}/);
    const res = await page.goto(`/services/servizio-prova-${stamp}`);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
  });

  test("invalid input shows field errors", async ({ page }) => {
    await page.goto("/admin/services/new");
    await page.getByLabel("Nome del servizio").fill("Prova link");
    await page.getByLabel(/Link Fresha specifico/).fill("https://example.com/not-fresha");
    await save(page, /Crea servizio/);
    await expect(page.getByText(/link ufficiale Fresha/i)).toBeVisible();
  });

  test("upload a gallery photo; publishing requires client consent", async ({ page }) => {
    await page.goto("/admin/gallery/new");
    await page.getByLabel("Tipo").selectOption("single");
    await page.locator('input[name="image_path__file"]').setInputFiles(photo);
    await page.getByLabel(/^Testo alternativo/).first().fill(`Balayage di prova ${stamp}`);
    await page.locator("#f-title").fill(`Trasformazione ${stamp}`);
    await page.locator('select[name="status"]').selectOption("published");
    await save(page, /Crea /);
    await expect(page.getByText(/Per pubblicare conferma di avere il consenso/)).toBeVisible();
    await page.getByLabel(/Confermo di avere il consenso/).check();
    await page.locator('input[name="image_path__file"]').setInputFiles(photo);
    await save(page, /Crea /);
    await page.waitForURL(/\/admin\/gallery\/[0-9a-f-]{36}/);
    await page.goto("/transformations");
    await expect(page.getByRole("img", { name: `Balayage di prova ${stamp}` }).first()).toBeVisible();
  });

  test("bulk upload creates draft gallery items (never published automatically)", async ({ page }) => {
    await page.goto("/admin/gallery-upload");
    await page.locator("#bulk-files").setInputFiles([photo, photo]);
    await expect(page.getByText("Caricata · completa")).toHaveCount(2, { timeout: 30_000 });
    await page.goto("/admin/gallery?status=draft");
    await expect(page.getByText(/Bozza/).first()).toBeVisible();
  });

  test("rejects images that are too small", async ({ page }) => {
    await page.goto("/admin/gallery/new");
    await page.getByLabel("Tipo").selectOption("single");
    await page.locator('input[name="image_path__file"]').setInputFiles(path.join(TMP, "too-small.jpg"));
    await page.getByLabel(/^Testo alternativo/).first().fill("Piccola");
    await save(page, /Crea /);
    await expect(page.getByText(/almeno 400/i).first()).toBeVisible();
  });

  test("create and then edit a team member", async ({ page }) => {
    await page.goto("/admin/team/new");
    await page.locator("#f-full_name").fill(`Persona Prova ${stamp}`);
    await page.locator("#f-role_title").fill("Stylist");
    await save(page, /Crea /);
    await page.waitForURL(/\/admin\/team\/[0-9a-f-]{36}/);
    await page.locator("#f-bio:visible").fill("Biografia di prova scritta da un test automatico.");
    await save(page, "Salva modifiche");
    await expect(page.getByText("Modifiche salvate.")).toBeVisible();
  });

  test("publish a journal article", async ({ page }) => {
    const title = `Articolo prova ${stamp}`;
    await page.goto("/admin/journal/new");
    await page.locator("#f-title").fill(title);
    await page.locator("#f-body").fill("## Sottotitolo\n\nUn paragrafo con **grassetto**.");
    await page.locator('select[name="status"]').selectOption("published");
    await save(page, /Crea /);
    await page.waitForURL(/\/admin\/journal\/[0-9a-f-]{36}/);
    const res = await page.goto(`/journal/articolo-prova-${stamp}`);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await expect(page.locator("strong", { hasText: "grassetto" })).toBeVisible();
  });
});

test.describe("admin: editor permissions", () => {
  test.use({ storageState: authState("editor") });

  test("editor cannot open owner-only areas", async ({ page }) => {
    await page.goto("/admin/users");
    await expect(page).toHaveURL(/\/admin\?error=forbidden/);
    await page.goto("/admin/activity");
    await expect(page).toHaveURL(/\/admin\?error=forbidden/);
  });

  test("editor sees business settings read-only", async ({ page }) => {
    await page.goto("/admin/settings");
    await expect(page.getByText("Solo il titolare può modificare questi dati.")).toBeVisible();
    await expect(page.getByLabel("Link di prenotazione Fresha")).toBeDisabled();
  });
});
