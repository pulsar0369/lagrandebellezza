import { expect, test } from "@playwright/test";
import { testUser } from "./helpers";

// Local Supabase captures auth emails in Mailpit instead of sending them.
const MAILPIT = process.env.MAILPIT_URL ?? "http://127.0.0.1:54324";

async function latestLinkFor(email: string, after: number): Promise<string | null> {
  const list = await (await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${email}`)}`)).json();
  const msg = (list.messages ?? []).find((m: { Created: string }) => Date.parse(m.Created) >= after);
  if (!msg) return null;
  const full = await (await fetch(`${MAILPIT}/api/v1/message/${msg.ID}`)).json();
  const match = /href="([^"]*\/auth\/confirm[^"]*)"/.exec(full.HTML ?? "");
  return match ? match[1].replace(/&amp;/g, "&") : null;
}

test("forgot password: generic response, email link, new password works", async ({ page }) => {
  const user = testUser("reset");
  const started = Date.now() - 1000;

  await page.goto("/admin/forgot-password");
  await page.fill("#email", user.email);
  await page.click("button[type=submit]");
  // Same message whether or not the account exists (no account enumeration).
  await expect(page.getByRole("status").or(page.getByText(/se l.indirizzo/i)).first()).toBeVisible();

  let link: string | null = null;
  await expect
    .poll(async () => (link = await latestLinkFor(user.email, started)), { timeout: 20_000 })
    .not.toBeNull();
  expect(link).toContain("token_hash=");
  expect(link).toContain("type=recovery");

  await page.goto(link!);
  await expect(page).toHaveURL(/\/admin\/reset-password/);
  const newPassword = `Nuova-${Date.now()}-Pw1`;
  await page.fill("#password", newPassword);
  await page.fill("#confirm", newPassword);
  await page.click("button[type=submit]");
  await page.waitForURL(/\/admin\?password=updated/);

  // A used link cannot be replayed.
  await page.context().clearCookies();
  await page.goto(link!);
  await expect(page).toHaveURL(/\/admin\/login\?error=link/);

  await page.goto("/admin/login");
  await page.fill("#email", user.email);
  await page.fill("#password", newPassword);
  await page.click("button[type=submit]");
  await page.waitForURL(/\/admin$/);
});
