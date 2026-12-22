import { notFound, redirect } from "next/navigation";
import { getAdminSession, type AdminRole } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getWebsiteSettings } from "@/lib/data/public";
import { ContentModule, type Category, type ContentModuleKey } from "@/components/admin/content-managers";
import { EnquiriesManager, type AdminEnquiryRow } from "@/components/admin/enquiries-manager";
import { UsersManager, type ActivityLogRow, type AdminUserRow } from "@/components/admin/users-manager";
import { SchoolInfoManager } from "@/components/admin/school-info-manager";
import { SettingsManager } from "@/components/admin/settings-manager";
import { PagesManager } from "@/components/admin/pages-manager";
import { resolveProgrammeImages } from "@/lib/site-content";
import {
  AnalyticsDashboard, HomepageManager, MediaLibraryManager, NotificationsManager,
  SecuritySystemManager, SeoManager, TrashManager,
  type EmailTemplateRow, type MediaFileRow, type NotificationRow, type RevisionRow, type SeoPageRow, type TrashRow,
} from "@/components/admin/suite-managers";
import type { HomepageConfig } from "@/server/actions/admin-suite";
import type { Row } from "@/components/admin/resource-manager";

export const dynamic = "force-dynamic";

const MODULE_ROLES: Record<string, AdminRole[]> = {
  news: ["super_admin", "admin", "editor"],
  announcements: ["super_admin", "admin", "editor"],
  events: ["super_admin", "admin", "editor"],
  gallery: ["super_admin", "admin", "editor"],
  downloads: ["super_admin", "admin", "editor"],
  calendar: ["super_admin", "admin", "editor"],
  faqs: ["super_admin", "admin", "editor"],
  testimonials: ["super_admin", "admin", "editor"],
  notifications: ["super_admin", "admin", "editor"],
  media: ["super_admin", "admin", "editor"],
  analytics: ["super_admin", "admin"],
  homepage: ["super_admin", "admin", "editor"],
  pages: ["super_admin", "admin", "editor"],
  seo: ["super_admin", "admin"],
  trash: ["super_admin", "admin"],
  "school-info": ["super_admin", "admin"],
  programmes: ["super_admin", "admin"],
  enquiries: ["super_admin", "admin"],
  users: ["super_admin"],
  settings: ["super_admin"],
  security: ["super_admin", "admin", "editor"],
};

const CONTENT_TABLES: Record<ContentModuleKey, { table: string; orderBy: string; ascending?: boolean }> = {
  news: { table: "news", orderBy: "created_at", ascending: false },
  announcements: { table: "announcements", orderBy: "priority", ascending: false },
  events: { table: "events", orderBy: "starts_at", ascending: true },
  gallery: { table: "gallery_items", orderBy: "sort_order", ascending: true },
  staff: { table: "staff", orderBy: "sort_order", ascending: true },
  programmes: { table: "academic_programmes", orderBy: "sort_order", ascending: true },
  downloads: { table: "downloads", orderBy: "created_at", ascending: false },
  calendar: { table: "academic_calendar_items", orderBy: "starts_at", ascending: true },
  faqs: { table: "faqs", orderBy: "sort_order", ascending: true },
  testimonials: { table: "testimonials", orderBy: "sort_order", ascending: true },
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
      const [rowsRes, catsRes, wsRes] = await Promise.all([
        supabase.from(table).select("*").order(orderBy, { ascending: Boolean(ascending) }),
        key === "news"
          ? supabase.from("news_categories").select("id, name, slug").order("name", { ascending: true })
          : Promise.resolve({ data: null }),
        key === "programmes"
          ? supabase.from("website_settings").select("homepage_config").eq("id", 1).maybeSingle()
          : Promise.resolve({ data: null }),
      ]);
      rows = (rowsRes.data as Row[] | null) ?? [];
      if (key === "programmes" && wsRes.data) {
        const imgs = resolveProgrammeImages(wsRes.data.homepage_config as Record<string, unknown> | null);
        rows = rows.map((r) => ({ ...r, image_url: imgs[String(r.slug ?? "")] ?? "" }));
      }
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

  if (module === "analytics") {
    let totalViews = 0, dailyViews = 0, weeklyViews = 0, monthlyViews = 0, admissionsCount = 0, downloadsCount = 0;
    const devices = { desktop: 0, mobile: 0, tablet: 0 };
    let topPages: { path: string; count: number }[] = [];
    let referrers: { source: string; count: number }[] = [];
    if (supabase) {
      const now = Date.now();
      const d1 = new Date(now - 86400000).toISOString();
      const d7 = new Date(now - 7 * 86400000).toISOString();
      const d30 = new Date(now - 30 * 86400000).toISOString();
      const [pvRes, admRes, dlRes] = await Promise.all([
        supabase.from("page_views").select("path, device_type, referrer, created_at").order("created_at", { ascending: false }).limit(1000),
        supabase.from("admissions").select("id", { count: "exact", head: true }),
        supabase.from("downloads").select("id", { count: "exact", head: true }).eq("is_public", true),
      ]);
      admissionsCount = admRes.count ?? 0;
      downloadsCount = dlRes.count ?? 0;
      const rows = pvRes.data ?? [];
      totalViews = rows.length;
      const pageMap = new Map<string, number>();
      const refMap = new Map<string, number>();
      for (const r of rows) {
        if (r.created_at >= d1) dailyViews++;
        if (r.created_at >= d7) weeklyViews++;
        if (r.created_at >= d30) monthlyViews++;
        if (r.device_type === "mobile") devices.mobile++;
        else if (r.device_type === "tablet") devices.tablet++;
        else devices.desktop++;
        pageMap.set(r.path, (pageMap.get(r.path) ?? 0) + 1);
        const ref = r.referrer || "Direct";
        refMap.set(ref, (refMap.get(ref) ?? 0) + 1);
      }
      topPages = Array.from(pageMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([path, count]) => ({ path, count }));
      referrers = Array.from(refMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([source, count]) => ({ source, count }));
    }
    return (
      <AnalyticsDashboard
        totalViews={totalViews} dailyViews={dailyViews} weeklyViews={weeklyViews} monthlyViews={monthlyViews}
        topPages={topPages} devices={devices} referrers={referrers} admissionsCount={admissionsCount} downloadsCount={downloadsCount}
      />
    );
  }

  if (module === "homepage") {
    let cfg: HomepageConfig = {};
    if (supabase) {
      const { data } = await supabase.from("website_settings").select("homepage_config").eq("id", 1).maybeSingle();
      cfg = (data?.homepage_config as HomepageConfig | null) ?? {};
    }
    return <HomepageManager initial={cfg} />;
  }

  if (module === "pages") {
    const settings = await getWebsiteSettings();
    return <PagesManager rawHomepageConfig={settings.homepage_config} />;
  }

  if (module === "seo") {
    let rows: SeoPageRow[] = [];
    if (supabase) {
      const { data } = await supabase.from("seo_pages").select("*").order("route_path", { ascending: true });
      rows = (data as SeoPageRow[] | null) ?? [];
    }
    return <SeoManager initialRows={rows} />;
  }

  if (module === "notifications") {
    let rows: NotificationRow[] = [];
    if (supabase) {
      const { data } = await supabase.from("admin_notifications").select("*").order("created_at", { ascending: false }).limit(50);
      rows = (data as NotificationRow[] | null) ?? [];
    }
    return <NotificationsManager initialRows={rows} />;
  }

  if (module === "media") {
    const files: MediaFileRow[] = [];
    if (supabase) {
      const folders = [
        "", "branding", "news", "events", "gallery", "staff", "downloads",
        "hero", "pages", "programmes", "facilities", "student-life", "seo", "library", "testimonials",
      ];
      for (const folder of folders) {
        const { data } = await supabase.storage.from("public-media").list(folder, { limit: 50 });
        for (const f of data ?? []) {
          if (!f.id) continue;
          const path = folder ? `${folder}/${f.name}` : f.name;
          const { data: pub } = supabase.storage.from("public-media").getPublicUrl(path);
          files.push({
            name: f.name,
            path,
            url: pub.publicUrl,
            size: Number((f.metadata as { size?: number } | null)?.size ?? 0),
            mimeType: String((f.metadata as { mimetype?: string } | null)?.mimetype ?? ""),
            createdAt: f.created_at ?? "",
          });
        }
      }
    }
    return <MediaLibraryManager initialFiles={files} />;
  }

  if (module === "trash") {
    let trash: TrashRow[] = [];
    let revisions: RevisionRow[] = [];
    if (supabase) {
      const [tRes, rRes] = await Promise.all([
        supabase.from("trash_items").select("id, entity, title, deleted_at").order("deleted_at", { ascending: false }).limit(50),
        supabase.from("content_revisions").select("id, entity, title, created_at").order("created_at", { ascending: false }).limit(50),
      ]);
      trash = (tRes.data as TrashRow[] | null) ?? [];
      revisions = (rRes.data as RevisionRow[] | null) ?? [];
    }
    return <TrashManager trash={trash} revisions={revisions} />;
  }

  if (module === "security") {
    let maint = false, maintMsg = "", title404 = "", msg404 = "", hc = false, altReq = false;
    let templates: EmailTemplateRow[] = [];
    if (supabase) {
      const [wsRes, tplRes] = await Promise.all([
        supabase.from("website_settings").select("maintenance_mode, maintenance_message, error_pages, accessibility_config").eq("id", 1).maybeSingle(),
        supabase.from("email_templates").select("*").order("name", { ascending: true }),
      ]);
      const ws = wsRes.data;
      if (ws) {
        maint = Boolean(ws.maintenance_mode);
        maintMsg = ws.maintenance_message ?? "";
        const ep = (ws.error_pages as { title_404?: string; message_404?: string } | null) ?? {};
        title404 = ep.title_404 ?? "";
        msg404 = ep.message_404 ?? "";
        const ac = (ws.accessibility_config as { high_contrast_focus?: boolean; enforce_alt_text?: boolean } | null) ?? {};
        hc = Boolean(ac.high_contrast_focus);
        altReq = Boolean(ac.enforce_alt_text);
      }
      templates = (tplRes.data as EmailTemplateRow[] | null) ?? [];
    }
    return (
      <SecuritySystemManager
        maintenanceMode={maint} maintenanceMessage={maintMsg}
        error404Title={title404} error404Message={msg404}
        highContrastFocus={hc} enforceAltText={altReq}
        templates={templates} isSuperAdmin={session.role === "super_admin"}
      />
    );
  }

  notFound();
}
