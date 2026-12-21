import { notFound, redirect } from "next/navigation";
import { getAdminSession, type AdminRole } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getWebsiteSettings } from "@/lib/data/public";
import { ContentModule, type Category, type ContentModuleKey } from "@/components/admin/content-managers";
import { EnquiriesManager, type AdminEnquiryRow } from "@/components/admin/enquiries-manager";
import { UsersManager, type ActivityLogRow, type AdminUserRow } from "@/components/admin/users-manager";
import { SchoolInfoManager } from "@/components/admin/school-info-manager";
import { SettingsManager } from "@/components/admin/settings-manager";
import type { Row } from "@/components/admin/resource-manager";

export const dynamic = "force-dynamic";

const MODULE_ROLES: Record<string, AdminRole[]> = {
  news: ["super_admin", "admin", "editor"],
  announcements: ["super_admin", "admin", "editor"],
  events: ["super_admin", "admin", "editor"],
  gallery: ["super_admin", "admin", "editor"],
  downloads: ["super_admin", "admin", "editor"],
  "school-info": ["super_admin", "admin"],
  staff: ["super_admin", "admin"],
  programmes: ["super_admin", "admin"],
  enquiries: ["super_admin", "admin"],
  users: ["super_admin"],
  settings: ["super_admin"],
};

const CONTENT_TABLES: Record<ContentModuleKey, { table: string; orderBy: string; ascending?: boolean }> = {
  news: { table: "news", orderBy: "created_at", ascending: false },
  announcements: { table: "announcements", orderBy: "priority", ascending: false },
  events: { table: "events", orderBy: "starts_at", ascending: true },
  gallery: { table: "gallery_items", orderBy: "sort_order", ascending: true },
  staff: { table: "staff", orderBy: "sort_order", ascending: true },
  programmes: { table: "academic_programmes", orderBy: "sort_order", ascending: true },
  downloads: { table: "downloads", orderBy: "created_at", ascending: false },
};

export default async function AdminModulePage({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params;
  const allowedRoles = MODULE_ROLES[module];
  if (!allowedRoles) notFound();

  const session = await getAdminSession();
  if (!session || !allowedRoles.includes(session.role)) {
    redirect("/admin");
  }

  const supabase = await createSupabaseServerClient();

  if (module in CONTENT_TABLES) {
    const key = module as ContentModuleKey;
    const { table, orderBy, ascending } = CONTENT_TABLES[key];
    let rows: Row[] = [];
    let categories: Category[] = [];

    if (supabase) {
      const [rowsRes, catsRes] = await Promise.all([
        supabase.from(table).select("*").order(orderBy, { ascending: Boolean(ascending) }),
        key === "news"
          ? supabase.from("news_categories").select("id, name, slug").order("name", { ascending: true })
          : Promise.resolve({ data: null }),
      ]);
      rows = (rowsRes.data as Row[] | null) ?? [];
      categories = (catsRes.data as Category[] | null) ?? [];
    }

    return <ContentModule module={key} rows={rows} categories={categories} />;
  }

  if (module === "enquiries") {
    let rows: AdminEnquiryRow[] = [];
    if (supabase) {
      const { data } = await supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false });
      rows = (data as AdminEnquiryRow[] | null) ?? [];
    }
    return <EnquiriesManager initialRows={rows} />;
  }

  if (module === "users") {
    let users: AdminUserRow[] = [];
    let activity: ActivityLogRow[] = [];
    if (supabase) {
      const [usersRes, actRes] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, full_name, email, is_active, created_at, roles(name)")
          .order("created_at", { ascending: true }),
        supabase
          .from("activity_log")
          .select("id, action, entity, created_at, profiles(full_name)")
          .order("created_at", { ascending: false })
          .limit(30),
      ]);
      if (usersRes.data) {
        users = usersRes.data.map((u) => {
          const r = Array.isArray(u.roles) ? u.roles[0] : u.roles;
          return {
            id: u.id,
            full_name: u.full_name,
            email: u.email,
            role_name: (r?.name as AdminRole | undefined) ?? "editor",
            is_active: u.is_active,
            created_at: u.created_at,
          };
        });
      }
      if (actRes.data) {
        activity = actRes.data.map((a) => {
          const p = Array.isArray(a.profiles) ? a.profiles[0] : a.profiles;
          return {
            id: a.id,
            action: a.action,
            entity: a.entity,
            created_at: a.created_at,
            actor_name: p?.full_name ?? "System",
          };
        });
      }
    }
    return <UsersManager initialUsers={users} activityLog={activity} currentUserId={session.id} />;
  }

  if (module === "school-info") {
    const settings = await getWebsiteSettings();
    return <SchoolInfoManager initialInfo={settings.school_info} />;
  }

  if (module === "settings") {
    const settings = await getWebsiteSettings();
    return <SettingsManager initialSettings={settings} />;
  }

  notFound();
}
