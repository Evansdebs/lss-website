"use server";

import { revalidatePath } from "next/cache";
import { getAdminSession, type AdminRole, type AdminSession } from "@/lib/auth/session";
import { siteConfig } from "@/lib/site-config";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type ActionResult<T = undefined> = T extends undefined
  ? { ok: true; error?: never } | { ok: false; error: string }
  : { ok: true; data: T; error?: never } | { ok: false; error: string };

type SupabaseServer = NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>;

async function requireRole(
  allowed: AdminRole[],
): Promise<{ session: AdminSession; supabase: SupabaseServer } | { error: string }> {
  const session = await getAdminSession();
  if (!session) return { error: "You must be signed in to perform this action." };
  if (!allowed.includes(session.role)) {
    return { error: "You do not have permission to perform this action." };
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { error: "Supabase is not configured." };
  }
  return { session, supabase };
}

async function logActivity(supabase: SupabaseServer, actorId: string, action: string, entity: string, entityId?: string) {
  try {
    await supabase.from("activity_log").insert({ actor_id: actorId, action, entity, entity_id: entityId ?? null });
  } catch {
    // Non-blocking
  }
}

// ============================================================================
// ACADEMIC CALENDAR
// ============================================================================
export async function upsertCalendarItemAction(input: {
  id?: string;
  title: string;
  category: "term" | "exam" | "pta" | "holiday" | "activity";
  starts_at: string;
  ends_at?: string | null;
  description?: string | null;
  is_published: boolean;
}): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };
  if (!input.title.trim() || !input.starts_at) return { ok: false, error: "Title and start date are required." };

  const payload = {
    title: input.title.trim(),
    category: input.category,
    starts_at: input.starts_at,
    ends_at: input.ends_at || null,
    description: input.description?.trim() || null,
    is_published: input.is_published,
  };

  const { error } = input.id
    ? await auth.supabase.from("academic_calendar_items").update(payload).eq("id", input.id)
    : await auth.supabase.from("academic_calendar_items").insert(payload);

  if (error) return { ok: false, error: error.message };
  await logActivity(auth.supabase, auth.session.id, `${input.id ? "Updated" : "Created"} calendar item "${payload.title}"`, "academic_calendar_items", input.id);
  revalidatePath("/admin/calendar");
  revalidatePath("/academics");
  return { ok: true };
}

export async function toggleCalendarItemAction(id: string, isPublished: boolean): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };
  const { error } = await auth.supabase.from("academic_calendar_items").update({ is_published: isPublished }).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/calendar");
  return { ok: true };
}

export async function deleteCalendarItemAction(id: string): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };
  const { error } = await auth.supabase.from("academic_calendar_items").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/calendar");
  return { ok: true };
}

// ============================================================================
// FAQs
// ============================================================================
export async function upsertFaqAction(input: {
  id?: string;
  question: string;
  answer: string;
  category: string;
  sort_order: number;
  is_published: boolean;
}): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };
  if (!input.question.trim() || !input.answer.trim()) return { ok: false, error: "Question and answer are required." };

  const payload = {
    question: input.question.trim(),
    answer: input.answer.trim(),
    category: input.category.trim() || "General",
    sort_order: Number.isFinite(input.sort_order) ? input.sort_order : 0,
    is_published: input.is_published,
  };

  const { error } = input.id
    ? await auth.supabase.from("faqs").update(payload).eq("id", input.id)
    : await auth.supabase.from("faqs").insert(payload);

  if (error) return { ok: false, error: error.message };
  await logActivity(auth.supabase, auth.session.id, `${input.id ? "Updated" : "Created"} FAQ`, "faqs", input.id);
  revalidatePath("/admin/faqs");
  revalidatePath("/admissions/faq");
  return { ok: true };
}

export async function toggleFaqAction(id: string, isPublished: boolean): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };
  const { error } = await auth.supabase.from("faqs").update({ is_published: isPublished }).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/faqs");
  revalidatePath("/admissions/faq");
  return { ok: true };
}

export async function deleteFaqAction(id: string): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };
  const { error } = await auth.supabase.from("faqs").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/faqs");
  revalidatePath("/admissions/faq");
  return { ok: true };
}

// ============================================================================
// TESTIMONIALS
// ============================================================================
export async function upsertTestimonialAction(input: {
  id?: string;
  author_name: string;
  author_role: string;
  quote: string;
  photo_url?: string | null;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
}): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };
  if (!input.author_name.trim() || !input.quote.trim()) return { ok: false, error: "Author name and quote are required." };

  const payload = {
    author_name: input.author_name.trim(),
    author_role: input.author_role.trim() || "Parent",
    quote: input.quote.trim(),
    photo_url: input.photo_url?.trim() || null,
    is_featured: input.is_featured,
    is_published: input.is_published,
    sort_order: Number.isFinite(input.sort_order) ? input.sort_order : 0,
  };

  const { error } = input.id
    ? await auth.supabase.from("testimonials").update(payload).eq("id", input.id)
    : await auth.supabase.from("testimonials").insert(payload);

  if (error) return { ok: false, error: error.message };
  await logActivity(auth.supabase, auth.session.id, `${input.id ? "Updated" : "Created"} testimonial`, "testimonials", input.id);
  revalidatePath("/admin/testimonials");
  revalidatePath("/");
  return { ok: true };
}

export async function toggleTestimonialAction(id: string, isPublished: boolean): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };
  const { error } = await auth.supabase.from("testimonials").update({ is_published: isPublished }).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/testimonials");
  revalidatePath("/");
  return { ok: true };
}

export async function deleteTestimonialAction(id: string): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };
  const { error } = await auth.supabase.from("testimonials").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/testimonials");
  revalidatePath("/");
  return { ok: true };
}

// ============================================================================
// SEO MANAGEMENT
// ============================================================================
export async function upsertSeoPageAction(input: {
  id?: string;
  route_path: string;
  title: string;
  meta_description?: string | null;
  og_image?: string | null;
  no_index: boolean;
}): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };
  if (!input.route_path.trim() || !input.title.trim()) return { ok: false, error: "Route path and title are required." };

  const path = input.route_path.trim().startsWith("/") ? input.route_path.trim() : `/${input.route_path.trim()}`;
  const payload = {
    route_path: path,
    title: input.title.trim(),
    meta_description: input.meta_description?.trim() || null,
    og_image: input.og_image?.trim() || null,
    no_index: input.no_index,
  };

  const { error } = input.id
    ? await auth.supabase.from("seo_pages").update(payload).eq("id", input.id)
    : await auth.supabase.from("seo_pages").insert(payload);

  if (error) return { ok: false, error: error.message };
  await logActivity(auth.supabase, auth.session.id, `Updated SEO for ${path}`, "seo_pages", input.id);
  revalidatePath("/admin/seo");
  return { ok: true };
}

export async function deleteSeoPageAction(id: string): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };
  const { error } = await auth.supabase.from("seo_pages").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/seo");
  return { ok: true };
}

// ============================================================================
// HOMEPAGE, PAGE CONTENT & GLOBAL COPY MANAGEMENT
// ============================================================================
export type HomepageConfig = Record<string, unknown>;

async function readCurrentSettingsRow(supabase: SupabaseServer): Promise<{
  schoolName: string;
  homepageConfig: Record<string, unknown>;
  db: ReturnType<typeof createSupabaseAdminClient> extends infer A ? NonNullable<A> | SupabaseServer : SupabaseServer;
}> {
  const db = createSupabaseAdminClient() ?? supabase;
  const { data } = await db
    .from("website_settings")
    .select("school_name, homepage_config")
    .eq("id", 1)
    .maybeSingle();
  return {
    schoolName: data?.school_name || siteConfig.name,
    homepageConfig: (data?.homepage_config as Record<string, unknown> | null) ?? {},
    db,
  };
}

async function writeHomepageJson(
  supabase: SupabaseServer,
  schoolName: string,
  nextHomepageConfig: Record<string, unknown>,
): Promise<string | null> {
  const db = createSupabaseAdminClient() ?? supabase;
  const { data, error } = await db
    .from("website_settings")
    .upsert(
      { id: 1, school_name: schoolName, homepage_config: nextHomepageConfig },
      { onConflict: "id" },
    )
    .select("id");
  if (error) return error.message;
  if (!data || data.length === 0) {
    return "Could not update website_settings (permission denied by RLS — ensure your account has Admin or Super Admin role, or set SUPABASE_SERVICE_ROLE_KEY).";
  }
  return null;
}

export async function updateHomepageConfigAction(config: HomepageConfig): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { schoolName, homepageConfig: current } = await readCurrentSettingsRow(auth.supabase);
  const merged: Record<string, unknown> = {
    ...current,
    ...config,
    site_pages: current.site_pages ?? {},
    global_copy: current.global_copy ?? {},
    programme_images: current.programme_images ?? {},
  };

  const errMsg = await writeHomepageJson(auth.supabase, schoolName, merged);
  if (errMsg) return { ok: false, error: errMsg };

  await logActivity(auth.supabase, auth.session.id, "Updated homepage layout & copy", "website_settings", "1");
  revalidatePath("/", "layout");
  revalidatePath("/admin/homepage");
  return { ok: true };
}

export async function updateSitePageContentAction(
  route: string,
  pageContent: {
    title: string;
    eyebrow?: string;
    description: string;
    image: string;
    blocks: unknown[];
  },
): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };
  if (!route.startsWith("/")) return { ok: false, error: "Invalid page route." };
  if (!pageContent.title.trim()) return { ok: false, error: "Page title is required." };

  const { schoolName, homepageConfig: current } = await readCurrentSettingsRow(auth.supabase);
  const sitePages = ((current.site_pages ?? {}) as Record<string, unknown>);
  const nextPages = {
    ...sitePages,
    [route]: {
      title: pageContent.title.trim(),
      eyebrow: pageContent.eyebrow?.trim() ?? "",
      description: pageContent.description?.trim() ?? "",
      image: pageContent.image?.trim() ?? "",
      blocks: Array.isArray(pageContent.blocks) ? pageContent.blocks : [],
    },
  };

  const errMsg = await writeHomepageJson(auth.supabase, schoolName, { ...current, site_pages: nextPages });
  if (errMsg) return { ok: false, error: errMsg };

  await logActivity(auth.supabase, auth.session.id, `Updated page content for ${route}`, "site_pages", route);
  revalidatePath("/", "layout");
  revalidatePath(route);
  revalidatePath("/admin/pages");
  return { ok: true };
}

export async function resetSitePageContentAction(route: string): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { schoolName, homepageConfig: current } = await readCurrentSettingsRow(auth.supabase);
  const sitePages = { ...((current.site_pages ?? {}) as Record<string, unknown>) };
  delete sitePages[route];

  const errMsg = await writeHomepageJson(auth.supabase, schoolName, { ...current, site_pages: sitePages });
  if (errMsg) return { ok: false, error: errMsg };

  await logActivity(auth.supabase, auth.session.id, `Reset page content to default for ${route}`, "site_pages", route);
  revalidatePath("/", "layout");
  revalidatePath(route);
  revalidatePath("/admin/pages");
  return { ok: true };
}

export async function updateGlobalCopyAction(globalCopy: Record<string, unknown>): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { schoolName, homepageConfig: current } = await readCurrentSettingsRow(auth.supabase);
  const existingGlobal = ((current.global_copy ?? {}) as Record<string, unknown>);
  const errMsg = await writeHomepageJson(auth.supabase, schoolName, {
    ...current,
    global_copy: { ...existingGlobal, ...globalCopy },
  });
  if (errMsg) return { ok: false, error: errMsg };

  await logActivity(auth.supabase, auth.session.id, "Updated global website labels & form copy", "global_copy", "1");
  revalidatePath("/", "layout");
  revalidatePath("/admin/pages");
  return { ok: true };
}

// ============================================================================
// SYSTEM, MAINTENANCE, ERROR PAGES, ACCESSIBILITY & EMAIL TEMPLATES
// ============================================================================
export async function updateSystemConfigAction(input: {
  maintenance_mode: boolean;
  maintenance_message: string;
  error_pages: { title_404?: string; message_404?: string };
  accessibility_config: { high_contrast_focus?: boolean; enforce_alt_text?: boolean };
}): Promise<ActionResult> {
  const auth = await requireRole(["super_admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { error } = await auth.supabase
    .from("website_settings")
    .update({
      maintenance_mode: input.maintenance_mode,
      maintenance_message: input.maintenance_message.trim() || null,
      error_pages: input.error_pages,
      accessibility_config: input.accessibility_config,
    })
    .eq("id", 1);

  if (error) return { ok: false, error: error.message };
  await logActivity(auth.supabase, auth.session.id, "Updated system & maintenance settings", "website_settings", "1");
  revalidatePath("/admin/security");
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function upsertEmailTemplateAction(input: {
  id?: string;
  template_key: string;
  name: string;
  subject: string;
  body: string;
  is_active: boolean;
}): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };
  if (!input.template_key.trim() || !input.name.trim() || !input.subject.trim()) {
    return { ok: false, error: "Key, name, and subject are required." };
  }

  const payload = {
    template_key: input.template_key.trim().toLowerCase().replace(/\s+/g, "_"),
    name: input.name.trim(),
    subject: input.subject.trim(),
    body: input.body.trim(),
    is_active: input.is_active,
  };

  const { error } = input.id
    ? await auth.supabase.from("email_templates").update(payload).eq("id", input.id)
    : await auth.supabase.from("email_templates").insert(payload);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/security");
  return { ok: true };
}

// ============================================================================
// NOTIFICATIONS
// ============================================================================
export async function markNotificationReadAction(id: string, isRead: boolean): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };
  const { error } = await auth.supabase.from("admin_notifications").update({ is_read: isRead }).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/notifications");
  return { ok: true };
}

export async function markAllNotificationsReadAction(): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };
  const { error } = await auth.supabase.from("admin_notifications").update({ is_read: true }).eq("is_read", false);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/notifications");
  return { ok: true };
}

export async function deleteNotificationAction(id: string): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };
  const { error } = await auth.supabase.from("admin_notifications").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/notifications");
  return { ok: true };
}

// ============================================================================
// TRASH / RECYCLE BIN
// ============================================================================
export async function deleteTrashItemAction(id: string): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };
  const { error } = await auth.supabase.from("trash_items").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/trash");
  return { ok: true };
}

// ============================================================================
// PASSWORD, BACKUP & GLOBAL SEARCH
// ============================================================================
export async function changePasswordAction(newPassword: string): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };
  if (newPassword.length < 8) return { ok: false, error: "Password must be at least 8 characters." };

  const { error } = await auth.supabase.auth.updateUser({ password: newPassword });
  if (error) return { ok: false, error: error.message };
  await logActivity(auth.supabase, auth.session.id, "Changed account password", "auth");
  return { ok: true };
}

export async function exportBackupAction(): Promise<ActionResult<{ json: string }>> {
  const auth = await requireRole(["super_admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const tables = [
    "website_settings", "news_categories", "news", "announcements", "events",
    "gallery_items", "staff", "academic_programmes", "downloads",
    "academic_calendar_items", "faqs", "testimonials", "seo_pages", "email_templates",
  ];
  const backup: Record<string, unknown> = { exported_at: new Date().toISOString() };
  for (const t of tables) {
    const { data } = await auth.supabase.from(t).select("*");
    backup[t] = data ?? [];
  }
  await logActivity(auth.supabase, auth.session.id, "Exported full website backup", "backup");
  return { ok: true, data: { json: JSON.stringify(backup, null, 2) } };
}

export async function globalSearchAction(query: string): Promise<
  ActionResult<{ title: string; subtitle: string; href: string }[]>
> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };
  const q = query.trim();
  if (q.length < 2) return { ok: true, data: [] };

  const like = `%${q}%`;
  const [newsRes, evtRes, admRes, enqRes] = await Promise.all([
    auth.supabase.from("news").select("title").ilike("title", like).limit(4),
    auth.supabase.from("events").select("title").ilike("title", like).limit(4),
    auth.supabase.from("admissions").select("student_full_name, reference_no").ilike("student_full_name", like).limit(4),
    auth.supabase.from("contact_messages").select("subject, name").ilike("subject", like).limit(4),
  ]);

  const results: { title: string; subtitle: string; href: string }[] = [];
  (newsRes.data ?? []).forEach((r) => results.push({ title: r.title, subtitle: "News", href: "/admin/news" }));
  (evtRes.data ?? []).forEach((r) => results.push({ title: r.title, subtitle: "Event", href: "/admin/events" }));
  (admRes.data ?? []).forEach((r) => results.push({ title: `${r.student_full_name} (${r.reference_no})`, subtitle: "Admission", href: "/admin/admissions" }));
  (enqRes.data ?? []).forEach((r) => results.push({ title: r.subject, subtitle: `Enquiry • ${r.name}`, href: "/admin/enquiries" }));

  return { ok: true, data: results };
}
