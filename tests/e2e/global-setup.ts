import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

export const E2E_DIR = path.join(process.cwd(), "tests", "e2e", ".tmp");
export const USERS_FILE = path.join(E2E_DIR, "users.json");

/**
 * Prepares the LOCAL test database: throw-away owner and editor accounts with a
 * random password generated per run, cleared rate limits, and a test image.
 * Never runs against a remote Supabase project.
 */
export default async function globalSetup() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const secret = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+/.test(url)) {
    throw new Error("E2E tests only run against the local Supabase stack (npx supabase start).");
  }
  if (!secret) throw new Error("SUPABASE_SECRET_KEY missing in .env.local");

  const admin = createClient(url, secret, { auth: { persistSession: false } });
  const password = `E2e-${randomBytes(9).toString("base64url")}-9a`;
  const users = {
    owner: { email: "e2e-owner@example.test", password, role: "owner" as const, name: "Titolare Test" },
    editor: { email: "e2e-editor@example.test", password, role: "editor" as const, name: "Editor Test" },
    // Used only by the sign-out test: signing out revokes that user's sessions.
    session: { email: "e2e-session@example.test", password, role: "editor" as const, name: "Sessione Test" },
    // Used only by the password-reset test, which changes its password.
    reset: { email: "e2e-reset@example.test", password, role: "editor" as const, name: "Reset Test" },
  };

  const { data: list } = await admin.auth.admin.listUsers({ perPage: 1000 });
  for (const u of Object.values(users)) {
    const existing = list?.users.find((x) => x.email === u.email);
    const id = existing
      ? (await admin.auth.admin.updateUserById(existing.id, { password: u.password })).data.user!.id
      : (await admin.auth.admin.createUser({ email: u.email, password: u.password, email_confirm: true })).data.user!.id;
    const { error } = await admin
      .from("profiles")
      .upsert({ id, email: u.email, full_name: u.name, role: u.role, is_active: true });
    if (error) throw error;
  }
  // Local only: forget previous runs' rate-limit counters.
  await admin.from("rate_limits").delete().neq("key", "");

  mkdirSync(E2E_DIR, { recursive: true });
  writeFileSync(USERS_FILE, JSON.stringify(users));
  const gradient = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1125"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#DED1C0"/><stop offset="1" stop-color="#76564B"/></linearGradient></defs><rect width="900" height="1125" fill="url(#g)"/></svg>`,
  );
  await sharp(gradient).jpeg({ quality: 80 }).toFile(path.join(E2E_DIR, "test-photo.jpg"));
  await sharp({ create: { width: 200, height: 200, channels: 3, background: "#30251F" } })
    .jpeg()
    .toFile(path.join(E2E_DIR, "too-small.jpg"));
}
