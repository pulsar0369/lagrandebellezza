import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import type { Enums } from "@/types/database";

export type StaffRole = Enums<"staff_role">;
export type StaffUser = {
  id: string;
  email: string;
  fullName: string | null;
  role: StaffRole;
};

/**
 * Data Access Layer entry point for authentication. Verifies the session with
 * the Supabase Auth server (getUser) and loads the staff profile. Memoised
 * per request. Returns null for visitors and for authenticated users without
 * an active staff profile.
 */
export const getStaffUser = cache(async (): Promise<StaffUser | null> => {
  if (!isSupabaseConfigured) return null;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, is_active")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile || !profile.is_active) return null;
  return { id: profile.id, email: profile.email, fullName: profile.full_name, role: profile.role };
});

/** Use in admin pages: redirects to login when not authorised. */
export async function requireStaff(): Promise<StaffUser> {
  const user = await getStaffUser();
  if (!user) redirect("/admin/login");
  return user;
}

export async function requireOwnerPage(): Promise<StaffUser> {
  const user = await requireStaff();
  if (user.role !== "owner") redirect("/admin?error=forbidden");
  return user;
}

export class AuthorizationError extends Error {
  constructor(message = "Non autorizzato") {
    super(message);
    this.name = "AuthorizationError";
  }
}

/** Use in Server Actions: throws instead of redirecting. */
export async function assertStaff(): Promise<StaffUser> {
  const user = await getStaffUser();
  if (!user) throw new AuthorizationError();
  return user;
}

export async function assertOwner(): Promise<StaffUser> {
  const user = await assertStaff();
  if (user.role !== "owner") throw new AuthorizationError("Solo il titolare può eseguire questa operazione.");
  return user;
}
