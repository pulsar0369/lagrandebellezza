import { test as setup } from "@playwright/test";
import { authState, login } from "./helpers";

// Sign in once per role and reuse the session, so the suite stays well under
// the admin login rate limit (10 attempts / 15 minutes).
for (const role of ["owner", "editor"] as const) {
  setup(`sign in as ${role}`, async ({ page }) => {
    await login(page, role);
    await page.context().storageState({ path: authState(role) });
  });
}
