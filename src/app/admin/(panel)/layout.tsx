import { Suspense } from "react";
import { requireStaff } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/admin-shell";

async function AdminFrame({ children }: { children: React.ReactNode }) {
  const user = await requireStaff();
  const supabase = await createSupabaseServerClient();
  const { count } = await supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new");
  return (
    <AdminShell user={{ email: user.email, fullName: user.fullName, role: user.role }} newEnquiries={count ?? 0}>
      {children}
    </AdminShell>
  );
}

function AdminLoading() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#FAF7F2]" role="status">
      <span className="text-sm text-muted-strong">Caricamento…</span>
    </div>
  );
}

/** Every page below re-checks authorisation in its own data access (requireStaff/assertStaff). */
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminFrame>{children}</AdminFrame>
    </Suspense>
  );
}
