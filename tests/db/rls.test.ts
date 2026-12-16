/**
 * Row Level Security tests against the LOCAL Supabase stack (`npx supabase start`).
 * They create throw-away staff accounts and refuse to run against any
 * non-local Supabase URL, so they can never touch production data.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/types/database";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const secretKey = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const isLocal = /^http:\/\/(127\.0\.0\.1|localhost):\d+/.test(url);

const run = isLocal && anonKey && secretKey ? describe : describe.skip;
type Client = SupabaseClient<Database>;

const stamp = Date.now();
const password = `Rls-${stamp}-Aa1`;
const editorEmail = `rls-editor-${stamp}@example.test`;
const ownerEmail = `rls-owner-${stamp}@example.test`;

run("database security (RLS)", () => {
  let admin: Client;
  let anon: Client;
  let editor: Client;
  let owner: Client;
  const userIds: string[] = [];

  async function staffClient(email: string, role: "owner" | "editor"): Promise<Client> {
    const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
    if (error) throw error;
    userIds.push(data.user.id);
    const { error: pErr } = await admin.from("profiles").upsert({ id: data.user.id, email, role, is_active: true });
    if (pErr) throw pErr;
    const client = createClient<Database>(url, anonKey, { auth: { persistSession: false } });
    const { error: sErr } = await client.auth.signInWithPassword({ email, password });
    if (sErr) throw sErr;
    return client;
  }

  beforeAll(async () => {
    admin = createClient<Database>(url, secretKey, { auth: { persistSession: false } });
    anon = createClient<Database>(url, anonKey, { auth: { persistSession: false } });
    editor = await staffClient(editorEmail, "editor");
    owner = await staffClient(ownerEmail, "owner");
  });

  afterAll(async () => {
    for (const id of userIds) {
      await admin.from("profiles").delete().eq("id", id);
      await admin.auth.admin.deleteUser(id);
    }
    await admin.from("services").delete().like("slug", `rls-${stamp}%`);
    await admin.from("enquiries").delete().like("email", `%-${stamp}@example.test`);
  });

  describe("anonymous visitors", () => {
    it("can read published services but not drafts", async () => {
      await admin.from("services").insert({ name: "RLS draft", slug: `rls-${stamp}-draft`, status: "draft" });
      const { data } = await anon.from("services").select("slug, status");
      expect(data?.length).toBeGreaterThan(0);
      expect(data?.every((s) => s.status === "published")).toBe(true);
    });

    it("cannot read enquiries, profiles, activity logs or rate limits", async () => {
      for (const table of ["enquiries", "profiles", "admin_activity_logs", "rate_limits", "cta_clicks"] as const) {
        const { data } = await anon.from(table).select("*").limit(1);
        expect(data ?? [], table).toEqual([]);
      }
    });

    it("cannot write content", async () => {
      const { error } = await anon.from("services").insert({ name: "Hack", slug: `rls-${stamp}-hack`, status: "published" });
      expect(error).not.toBeNull();
      const { error: e2 } = await anon.from("site_settings").update({ hero_title: "hacked" }).eq("id", 1);
      const { data: s } = await admin.from("site_settings").select("hero_title").eq("id", 1).single();
      expect(e2 !== null || s?.hero_title !== "hacked").toBe(true);
    });

    it("cannot insert enquiries directly or call submit_enquiry", async () => {
      const { error } = await anon
        .from("enquiries")
        .insert({ name: "X", email: `x-${stamp}@example.test`, message: "direct insert attempt", privacy_acknowledged: true } as never);
      expect(error).not.toBeNull();
      const { error: rpcErr } = await anon.rpc("submit_enquiry" as never, {} as never);
      expect(rpcErr).not.toBeNull();
    });

    it("cannot upload to storage", async () => {
      const { error } = await anon.storage.from("gallery-images").upload(`rls-${stamp}.txt`, new Blob(["x"]), { contentType: "image/png" });
      expect(error).not.toBeNull();
    });
  });

  describe("editor", () => {
    it("can create and update content", async () => {
      const slug = `rls-${stamp}-editor`;
      const { error } = await editor.from("services").insert({ name: "Editor service", slug, status: "draft" });
      expect(error).toBeNull();
      const { data } = await editor.from("services").select("slug").eq("slug", slug);
      expect(data).toHaveLength(1);
    });

    it("can read enquiries (staff only)", async () => {
      const { error } = await editor.from("enquiries").select("id").limit(1);
      expect(error).toBeNull();
    });

    it("can edit editorial copy but not business/contact/booking details", async () => {
      const { error: ok } = await editor.from("site_settings").update({ hero_subtitle: `rls ${stamp}` }).eq("id", 1);
      expect(ok).toBeNull();
      const { error: blocked } = await editor
        .from("site_settings")
        .update({ fresha_booking_url: "https://www.fresha.com/hijack" })
        .eq("id", 1);
      expect(blocked).not.toBeNull();
      await admin.from("site_settings").update({ hero_subtitle: null }).eq("id", 1);
    });

    it("cannot change roles or manage staff", async () => {
      const { data: me } = await editor.auth.getUser();
      await editor.from("profiles").update({ role: "owner" }).eq("id", me.user!.id);
      const { data } = await admin.from("profiles").select("role").eq("id", me.user!.id).single();
      expect(data?.role).toBe("editor");
    });
  });

  describe("owner", () => {
    it("can change business details", async () => {
      const { data: before } = await admin.from("site_settings").select("phone").eq("id", 1).single();
      const { error } = await owner.from("site_settings").update({ phone: before?.phone ?? null }).eq("id", 1);
      expect(error).toBeNull();
    });

    it("records admin activity without customer personal data", async () => {
      const { data } = await owner.from("admin_activity_logs").select("*").order("created_at", { ascending: false }).limit(20);
      expect(data?.length).toBeGreaterThan(0);
      const serialised = JSON.stringify(data);
      expect(serialised).not.toContain("@example.test");
    });
  });

  describe("server-side enquiry function", () => {
    it("stores an enquiry and rate-limits repeated submissions", async () => {
      const key = `rls-test-${stamp}`;
      const results: Array<string | null> = [];
      for (let i = 0; i < 6; i++) {
        const { error } = await admin.rpc("submit_enquiry", {
          p_name: "Test Rls",
          p_email: `rate-${stamp}@example.test`,
          p_phone: null,
          p_category: "general",
          p_message: "Messaggio di prova per il test RLS.",
          p_marketing_consent: false,
          p_rate_key: key,
        } as never);
        results.push(error?.message ?? null);
      }
      expect(results.slice(0, 5).every((r) => r === null)).toBe(true);
      expect(results[5]).toMatch(/rate_limited/);
    });
  });
});
