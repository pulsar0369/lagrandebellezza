import { readFileSync } from "node:fs";
import path from "node:path";
import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

export const TMP = path.join(process.cwd(), "tests", "e2e", ".tmp");
type Role = "owner" | "editor" | "session" | "reset";

/** Saved, signed-in browser state per role (written by auth.setup.ts). */
export const authState = (role: Role) => path.join(TMP, `${role}.state.json`);
export function testUser(role: Role): { email: string; password: string } {
  return JSON.parse(readFileSync(path.join(TMP, "users.json"), "utf8"))[role];
}

export async function login(page: Page, role: Role) {
  const u = testUser(role);
  await page.goto("/admin/login");
  await page.fill("#email", u.email);
  await page.fill("#password", u.password);
  await page.click("button[type=submit]");
  await page.waitForURL(/\/admin(\?.*)?$/);
}

export async function seriousA11yViolations(page: Page) {
  const results = await new AxeBuilder({ page: page as unknown as ConstructorParameters<typeof AxeBuilder>[0]["page"] }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  return results.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
}

export async function hasHorizontalOverflow(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
}
