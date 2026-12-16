import "server-only";
import { requireStaff } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { EntityDef, OptionSource } from "./entities";
import type { Tables } from "@/types/database";

/** All admin reads go through the signed-in user's client: RLS applies. */

export async function listEntityRows(entity: EntityDef, opts: { status?: string; q?: string } = {}) {
  await requireStaff();
  const supabase = await createSupabaseServerClient();
  let query = supabase.from(entity.table).select("*").order(entity.list.orderBy, { ascending: entity.list.ascending }).limit(500);
  if (entity.list.hasStatus && opts.status && ["draft", "published", "archived"].includes(opts.status)) {
    query = query.eq("status" as never, opts.status as never);
  }
  if (opts.q) {
    const q = opts.q.replace(/[%,()]/g, " ").trim().slice(0, 80);
    if (q) query = query.ilike(entity.list.title as never, `%${q}%` as never);
  }
  const { data, error } = await query;
  if (error) console.error("[admin] list", entity.table, error.message);
  const now = Date.now();
  return ((data ?? []) as Array<Record<string, unknown>>).map((row): Record<string, unknown> => ({
    ...row,
    _scheduled: row.status === "published" && typeof row.published_at === "string" && Date.parse(row.published_at) > now,
  }));
}

export async function getEntityRow(entity: EntityDef, id: string) {
  await requireStaff();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from(entity.table).select("*").eq("id", id).maybeSingle();
  return (data as Record<string, unknown> | null) ?? null;
}

export async function loadOptions(sources: OptionSource[]) {
  await requireStaff();
  const supabase = await createSupabaseServerClient();
  const out: Partial<Record<OptionSource, Array<{ value: string; label: string }>>> = {};
  for (const source of new Set(sources)) {
    const { data } = await supabase.from(source).select("id, name").order("name");
    out[source] = ((data ?? []) as Array<{ id: string; name: string }>).map((r) => ({ value: r.id, label: r.name }));
  }
  return out;
}

export type EnquiryRow = Tables<"enquiries">;

export async function listEnquiries(opts: { status?: string; q?: string; category?: string }) {
  await requireStaff();
  const supabase = await createSupabaseServerClient();
  let query = supabase.from("enquiries").select("*").order("created_at", { ascending: false }).limit(300);
  if (opts.status && ["new", "in_progress", "contacted", "closed"].includes(opts.status)) {
    query = query.eq("status", opts.status as EnquiryRow["status"]);
  }
  if (opts.category && ["general", "colour", "cut", "treatment", "bridal", "other"].includes(opts.category)) {
    query = query.eq("category", opts.category as EnquiryRow["category"]);
  }
  if (opts.q) {
    const q = opts.q.replace(/[%,()*]/g, " ").trim().slice(0, 80);
    if (q) query = query.or(`name.ilike.%${q}%,email.ilike.%${q}%,phone.ilike.%${q}%,message.ilike.%${q}%`);
  }
  const { data } = await query;
  return data ?? [];
}

export async function getEnquiry(id: string) {
  await requireStaff();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("enquiries").select("*").eq("id", id).maybeSingle();
  return data;
}

export async function getAdminSettings() {
  await requireStaff();
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("site_settings").select("*").eq("id", 1).single();
  return data;
}

export async function getDashboardData() {
  await requireStaff();
  const supabase = await createSupabaseServerClient();
  const since = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  const countOf = async (table: "services" | "gallery_items" | "team_members" | "testimonials" | "blog_posts", status: "draft") => {
    const { count } = await supabase.from(table).select("id", { count: "exact", head: true }).eq("status", status);
    return count ?? 0;
  };
  const [newEnq, openEnq, recentEnq, clicks, recentGallery, recentPosts, recentServices, drafts, activity] = await Promise.all([
    supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("enquiries").select("id", { count: "exact", head: true }).in("status", ["new", "in_progress"]),
    supabase.from("enquiries").select("id, name, category, status, created_at").order("created_at", { ascending: false }).limit(5),
    supabase.from("cta_clicks").select("day, source, clicks").gte("day", since),
    supabase.from("gallery_items").select("id, title, image_path, status, created_at").order("created_at", { ascending: false }).limit(6),
    supabase.from("blog_posts").select("id, title, status, published_at, updated_at").eq("status", "published").order("published_at", { ascending: false }).limit(3),
    supabase.from("services").select("id, name, status, updated_at").eq("status", "published").order("updated_at", { ascending: false }).limit(3),
    Promise.all([
      countOf("services", "draft"),
      countOf("gallery_items", "draft"),
      countOf("team_members", "draft"),
      countOf("testimonials", "draft"),
      countOf("blog_posts", "draft"),
    ]),
    supabase.from("admin_activity_logs").select("id, action, entity_type, summary, created_at").order("created_at", { ascending: false }).limit(8),
  ]);
  const clickRows = clicks.data ?? [];
  const bySource = new Map<string, number>();
  clickRows.forEach((r) => bySource.set(r.source, (bySource.get(r.source) ?? 0) + r.clicks));
  return {
    newEnquiries: newEnq.count ?? 0,
    openEnquiries: openEnq.count ?? 0,
    recentEnquiries: recentEnq.data ?? [],
    clicksTotal: clickRows.reduce((n, r) => n + r.clicks, 0),
    clicksBySource: [...bySource.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6),
    clicksTracked: clickRows.length > 0,
    recentGallery: recentGallery.data ?? [],
    recentPublished: [
      ...(recentPosts.data ?? []).map((p) => ({ id: p.id, label: p.title, kind: "Articolo", href: `/admin/journal/${p.id}`, at: p.published_at ?? p.updated_at })),
      ...(recentServices.data ?? []).map((s) => ({ id: s.id, label: s.name, kind: "Servizio", href: `/admin/services/${s.id}`, at: s.updated_at })),
    ]
      .sort((a, b) => (a.at < b.at ? 1 : -1))
      .slice(0, 5),
    drafts: {
      services: drafts[0],
      gallery: drafts[1],
      team: drafts[2],
      testimonials: drafts[3],
      journal: drafts[4],
    },
    activity: activity.data ?? [],
  };
}

export async function listProfiles() {
  await requireStaff();
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("profiles").select("*").order("created_at");
  return data ?? [];
}

export async function listActivity() {
  await requireStaff();
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("admin_activity_logs")
    .select("id, action, entity_type, entity_id, summary, created_at, actor:profiles(email, full_name)")
    .order("created_at", { ascending: false })
    .limit(200);
  return data ?? [];
}
