import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AdminRole = "super_admin" | "admin" | "editor";

export type AdminSession = {
  id: string;
  email: string;
  fullName: string;
  role: AdminRole;
  isDemo: boolean;
};

/**
 * Resolves the current authenticated admin user from Supabase Auth + profiles/roles.
 * When Supabase is configured, returns null if unauthenticated or inactive.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    // Local preview mode (Supabase not configured yet)
    return {
      id: "demo-super-admin",
      email: "admin@example.com",
      fullName: "Demo Super Admin",
      role: "super_admin",
      isDemo: true,
    };
  }

  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, email, is_active, roles(name)")
    .eq("id", authData.user.id)
    .single();

  if (!profile || !profile.is_active) return null;

  const roleObj = Array.isArray(profile.roles) ? profile.roles[0] : profile.roles;
  const role = (roleObj?.name as AdminRole | undefined) ?? "editor";

  return {
    id: profile.id,
    email: profile.email,
    fullName: profile.full_name,
    role,
    isDemo: false,
  };
}
