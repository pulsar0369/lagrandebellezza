#!/usr/bin/env node
/**
 * Creates (or promotes) the FIRST OWNER account — run once, from a trusted machine.
 *
 *   node --env-file=.env.local scripts/create-owner.mjs owner@example.com "Nome Cognome"
 *
 * - Never sets or prints a password. Instead it prints a one-time link
 *   (invite for new users, recovery for existing ones) that lets the owner
 *   choose their own password at /admin/reset-password.
 * - With --send, Supabase emails the invitation instead of printing a link
 *   (requires Auth email/SMTP to be configured in Supabase).
 * - Requires NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY)
 *   and NEXT_PUBLIC_SITE_URL in the environment. Treat the printed link as a secret.
 */
import { createClient } from "@supabase/supabase-js";

const args = process.argv.slice(2);
const send = args.includes("--send");
const [email, fullName] = args.filter((a) => !a.startsWith("--"));
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error('Uso: node --env-file=.env.local scripts/create-owner.mjs owner@example.com "Nome Cognome" [--send]');
  process.exit(1);
}
if (!url || !key) {
  console.error("Mancano NEXT_PUBLIC_SUPABASE_URL e/o SUPABASE_SECRET_KEY.");
  process.exit(1);
}

const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const redirectTo = `${siteUrl}/auth/confirm`;

async function findUser(address) {
  for (let page = 1; page < 50; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const hit = data.users.find((u) => u.email?.toLowerCase() === address.toLowerCase());
    if (hit) return hit;
    if (data.users.length < 200) return null;
  }
  return null;
}

let user = await findUser(email);
let link = null;

if (!user && send) {
  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, { redirectTo, data: { full_name: fullName ?? null } });
  if (error) throw error;
  user = data.user;
} else if (!user) {
  const { data, error } = await admin.auth.admin.generateLink({ type: "invite", email, options: { redirectTo, data: { full_name: fullName ?? null } } });
  if (error) throw error;
  user = data.user;
  link = `${siteUrl}/auth/confirm?token_hash=${data.properties.hashed_token}&type=invite`;
} else {
  const { data, error } = await admin.auth.admin.generateLink({ type: "recovery", email, options: { redirectTo } });
  if (error) throw error;
  link = `${siteUrl}/auth/confirm?token_hash=${data.properties.hashed_token}&type=recovery`;
}

const { error: profileError } = await admin
  .from("profiles")
  .upsert({ id: user.id, email: email.toLowerCase(), full_name: fullName ?? null, role: "owner", is_active: true }, { onConflict: "id" });
if (profileError) throw profileError;

console.log(`\n✔ ${email} è ora TITOLARE (owner).`);
if (link) {
  console.log("\nLink monouso per impostare la password (scade a breve, non condividerlo):\n");
  console.log(`  ${link}\n`);
} else {
  console.log("\nInvito inviato via email da Supabase.\n");
}
