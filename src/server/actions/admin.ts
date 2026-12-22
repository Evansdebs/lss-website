"use server";

import { revalidatePath } from "next/cache";
import { getAdminSession, type AdminRole, type AdminSession } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { siteConfig } from "@/lib/site-config";
import type { SchoolInfo, SchoolSocials, SchoolStat } from "@/lib/data/public";
import { PURGEABLE_TABLES, type PurgeableTable } from "@/lib/admin/purge";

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
    return {
      error:
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
    };
  }
  return { session, supabase };
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

async function logActivity(
  supabase: SupabaseServer,
  actorId: string,
  action: string,
  entity: string,
  entityId?: string,
) {
  try {
    await supabase.from("activity_log").insert({
      actor_id: actorId,
      action,
      entity,
      entity_id: entityId ?? null,
    });
  } catch {
    // Do not block primary mutation if activity logging fails.
  }
}

function revalidateAllPublic() {
  revalidatePath("/", "layout");
  revalidatePath("/admin");
}

// ============================================================================
// STORAGE
// ============================================================================
const ALLOWED_UPLOAD_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "image/svg+xml",
  "image/bmp",
  "image/heic",
  "image/heif",
  "application/pdf",
  "video/mp4",
  "video/webm",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB

export async function uploadPublicMediaAction(
  formData: FormData,
): Promise<ActionResult<{ url: string; path: string }>> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const file = formData.get("file");
  const folderRaw = String(formData.get("folder") ?? "uploads");
  const folder = folderRaw.replace(/[^a-z0-9-_]/gi, "") || "uploads";

  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Please choose a file to upload." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "File exceeds the 15 MB upload limit." };
  }
  if (file.type && !ALLOWED_UPLOAD_TYPES.has(file.type) && !file.type.startsWith("image/")) {
    return {
      ok: false,
      error: "Unsupported file type. Allowed: images, PDF, MP4/WebM video, DOC/DOCX.",
    };
  }

  const ext = file.name.includes(".") ? file.name.split(".").pop()?.toLowerCase() : "bin";
  const baseName = slugify(file.name.replace(/\.[^/.]+$/, "")) || "file";
  const path = `${folder}/${Date.now()}-${baseName}.${ext}`;

  const adminClient = createSupabaseAdminClient();
  const storageClient = adminClient ?? auth.supabase;

  if (adminClient) {
    await adminClient.storage.createBucket("public-media", { public: true }).catch(() => null);
  }

  const buffer = await file.arrayBuffer();
  const { error } = await storageClient.storage
    .from("public-media")
    .upload(path, buffer, { contentType: file.type || "application/octet-stream", upsert: true });

  if (error) return { ok: false, error: error.message };

  const { data } = storageClient.storage.from("public-media").getPublicUrl(path);
  await logActivity(auth.supabase, auth.session.id, `Uploaded file ${file.name}`, "storage", path);

  return { ok: true, data: { url: data.publicUrl, path } };
}

export async function deletePublicMediaAction(path: string): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.storage.from("public-media").remove([path]);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.session.id, `Deleted media file`, "storage", path);
  return { ok: true };
}

export async function getAdmissionDocumentUrlAction(
  storagePath: string,
): Promise<ActionResult<{ url: string }>> {
  const auth = await requireRole(["super_admin", "admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const adminClient = createSupabaseAdminClient();
  const client = adminClient ?? auth.supabase;

  const { data, error } = await client.storage
    .from("admission-documents")
    .createSignedUrl(storagePath, 300);

  if (error || !data?.signedUrl) {
    return { ok: false, error: error?.message ?? "Could not generate document link." };
  }
  return { ok: true, data: { url: data.signedUrl } };
}

// ============================================================================
// ADMISSIONS
// ============================================================================
export type AdmissionStatus = "pending" | "under_review" | "approved" | "rejected";

export async function updateAdmissionStatusAction(
  id: string,
  status: AdmissionStatus,
  note?: string,
): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { data: current } = await auth.supabase
    .from("admissions")
    .select("status, reference_no")
    .eq("id", id)
    .single();

  const { error } = await auth.supabase
    .from("admissions")
    .update({ status, reviewed_by: auth.session.id })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };

  await auth.supabase.from("admission_status_history").insert({
    admission_id: id,
    from_status: current?.status ?? null,
    to_status: status,
    changed_by: auth.session.id,
    note: note?.trim() || null,
  });

  await logActivity(
    auth.supabase,
    auth.session.id,
    `Updated admission ${current?.reference_no ?? id} to ${status}`,
    "admissions",
    id,
  );

  revalidatePath("/admin/admissions");
  revalidatePath("/admin");
  return { ok: true };
}

export async function deleteAdmissionAction(id: string): Promise<ActionResult> {
  const auth = await requireRole(["super_admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { data: current } = await auth.supabase
    .from("admissions")
    .select("reference_no")
    .eq("id", id)
    .maybeSingle();

  const { error } = await auth.supabase.from("admissions").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(
    auth.supabase,
    auth.session.id,
    `Deleted admission ${current?.reference_no ?? id}`,
    "admissions",
    id,
  );

  revalidatePath("/admin/admissions");
  revalidatePath("/admin");
  return { ok: true };
}

// ============================================================================
// NEWS & CATEGORIES
// ============================================================================
export async function createNewsCategoryAction(
  name: string,
): Promise<ActionResult<{ id: number; name: string; slug: string }>> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const clean = name.trim();
  if (!clean) return { ok: false, error: "Category name is required." };
  const slug = slugify(clean);

  const { data, error } = await auth.supabase
    .from("news_categories")
    .insert({ name: clean, slug })
    .select("id, name, slug")
    .single();

  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.session.id, `Created news category "${clean}"`, "news_categories", String(data.id));
  revalidatePath("/admin/news");
  revalidatePath("/news");
  return { ok: true, data };
}

export async function deleteNewsCategoryAction(id: number): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  await auth.supabase.from("news").update({ category_id: null }).eq("category_id", id);
  const { error } = await auth.supabase.from("news_categories").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.session.id, "Deleted news category", "news_categories", String(id));
  revalidatePath("/admin/news");
  revalidatePath("/news");
  return { ok: true };
}

export async function upsertNewsAction(input: {
  id?: string;
  title: string;
  slug?: string;
  excerpt: string;
  body: string;
  cover_image?: string | null;
  category_id?: number | null;
  is_featured: boolean;
  status: "draft" | "published";
  published_at?: string | null;
}): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  if (!input.title.trim() || !input.excerpt.trim() || !input.body.trim()) {
    return { ok: false, error: "Title, excerpt, and body are required." };
  }

  const slug = input.slug?.trim() ? slugify(input.slug) : slugify(input.title);
  const payload = {
    title: input.title.trim(),
    slug,
    excerpt: input.excerpt.trim(),
    body: input.body.trim(),
    cover_image: input.cover_image?.trim() || null,
    category_id: input.category_id ?? null,
    is_featured: input.is_featured,
    status: input.status,
    published_at:
      input.status === "published"
        ? input.published_at || new Date().toISOString()
        : input.published_at || null,
    author_id: auth.session.id,
  };

  if (input.id) {
    const { error } = await auth.supabase.from("news").update(payload).eq("id", input.id);
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.session.id, `Updated news "${payload.title}"`, "news", input.id);
  } else {
    const { data, error } = await auth.supabase.from("news").insert(payload).select("id").single();
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.session.id, `Created news "${payload.title}"`, "news", data?.id);
  }

  revalidatePath("/admin/news");
  revalidatePath("/news");
  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true };
}

export async function toggleNewsStatusAction(
  id: string,
  status: "draft" | "published",
): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const updates: { status: "draft" | "published"; published_at?: string } = { status };
  if (status === "published") updates.published_at = new Date().toISOString();

  const { error } = await auth.supabase.from("news").update(updates).eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.session.id, `Set news status to ${status}`, "news", id);
  revalidatePath("/admin/news");
  revalidatePath("/news");
  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true };
}

export async function deleteNewsAction(id: string): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.from("news").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.session.id, "Deleted news article", "news", id);
  revalidatePath("/admin/news");
  revalidatePath("/news");
  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true };
}

// ============================================================================
// ANNOUNCEMENTS
// ============================================================================
export async function upsertAnnouncementAction(input: {
  id?: string;
  message: string;
  link_url?: string | null;
  priority: number;
  is_active: boolean;
  starts_at?: string | null;
  ends_at?: string | null;
}): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  if (!input.message.trim()) return { ok: false, error: "Message is required." };

  const payload = {
    message: input.message.trim(),
    link_url: input.link_url?.trim() || null,
    priority: Number.isFinite(input.priority) ? input.priority : 0,
    is_active: input.is_active,
    starts_at: input.starts_at || null,
    ends_at: input.ends_at || null,
  };

  if (input.id) {
    const { error } = await auth.supabase.from("announcements").update(payload).eq("id", input.id);
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.session.id, "Updated announcement", "announcements", input.id);
  } else {
    const { data, error } = await auth.supabase.from("announcements").insert(payload).select("id").single();
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.session.id, "Created announcement", "announcements", data?.id);
  }

  revalidatePath("/admin/announcements");
  revalidateAllPublic();
  return { ok: true };
}

export async function toggleAnnouncementAction(id: string, isActive: boolean): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.from("announcements").update({ is_active: isActive }).eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.session.id, `${isActive ? "Activated" : "Paused"} announcement`, "announcements", id);
  revalidatePath("/admin/announcements");
  revalidateAllPublic();
  return { ok: true };
}

export async function deleteAnnouncementAction(id: string): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.from("announcements").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.session.id, "Deleted announcement", "announcements", id);
  revalidatePath("/admin/announcements");
  revalidateAllPublic();
  return { ok: true };
}

// ============================================================================
// EVENTS
// ============================================================================
export async function upsertEventAction(input: {
  id?: string;
  title: string;
  slug?: string;
  summary: string;
  description: string;
  location: string;
  starts_at: string;
  ends_at?: string | null;
  cover_image?: string | null;
  status: "draft" | "published";
}): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  if (!input.title.trim() || !input.location.trim() || !input.starts_at) {
    return { ok: false, error: "Title, location, and start date/time are required." };
  }

  const slug = input.slug?.trim() ? slugify(input.slug) : slugify(input.title);
  const payload = {
    title: input.title.trim(),
    slug,
    summary: input.summary.trim() || input.title.trim(),
    description: input.description.trim() || input.summary.trim() || input.title.trim(),
    location: input.location.trim(),
    starts_at: new Date(input.starts_at).toISOString(),
    ends_at: input.ends_at ? new Date(input.ends_at).toISOString() : null,
    cover_image: input.cover_image?.trim() || null,
    status: input.status,
    created_by: auth.session.id,
  };

  if (input.id) {
    const { error } = await auth.supabase.from("events").update(payload).eq("id", input.id);
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.session.id, `Updated event "${payload.title}"`, "events", input.id);
  } else {
    const { data, error } = await auth.supabase.from("events").insert(payload).select("id").single();
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.session.id, `Created event "${payload.title}"`, "events", data?.id);
  }

  revalidatePath("/admin/events");
  revalidatePath("/events");
  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true };
}

export async function toggleEventStatusAction(
  id: string,
  status: "draft" | "published",
): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.from("events").update({ status }).eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.session.id, `Set event status to ${status}`, "events", id);
  revalidatePath("/admin/events");
  revalidatePath("/events");
  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true };
}

export async function deleteEventAction(id: string): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.from("events").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.session.id, "Deleted event", "events", id);
  revalidatePath("/admin/events");
  revalidatePath("/events");
  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true };
}

// ============================================================================
// GALLERY
// ============================================================================
export async function upsertGalleryItemAction(input: {
  id?: string;
  media_type: "image" | "video";
  title: string;
  caption?: string | null;
  alt_text: string;
  category: string;
  storage_path: string;
  sort_order: number;
  is_published: boolean;
}): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  if (!input.title.trim() || !input.storage_path.trim()) {
    return { ok: false, error: "Title and media file/URL are required." };
  }

  const payload = {
    media_type: input.media_type,
    title: input.title.trim(),
    caption: input.caption?.trim() || null,
    alt_text: input.alt_text.trim() || input.title.trim(),
    category: input.category.trim() || "Campus",
    storage_path: input.storage_path.trim(),
    sort_order: Number.isFinite(input.sort_order) ? input.sort_order : 0,
    is_published: input.is_published,
  };

  if (input.id) {
    const { error } = await auth.supabase.from("gallery_items").update(payload).eq("id", input.id);
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.session.id, `Updated gallery item "${payload.title}"`, "gallery_items", input.id);
  } else {
    const { data, error } = await auth.supabase.from("gallery_items").insert(payload).select("id").single();
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.session.id, `Added gallery item "${payload.title}"`, "gallery_items", data?.id);
  }

  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true };
}

export async function toggleGalleryItemAction(id: string, isPublished: boolean): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.from("gallery_items").update({ is_published: isPublished }).eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.session.id, `${isPublished ? "Published" : "Hidden"} gallery item`, "gallery_items", id);
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
  revalidatePath("/admin");
  return { ok: true };
}

export async function deleteGalleryItemAction(id: string): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.from("gallery_items").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.session.id, "Deleted gallery item", "gallery_items", id);
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
  revalidatePath("/admin");
  return { ok: true };
}

// ============================================================================
// STAFF
// ============================================================================
export async function upsertStaffAction(input: {
  id?: string;
  full_name: string;
  position: string;
  department?: string | null;
  bio?: string | null;
  photo_url?: string | null;
  sort_order: number;
  is_published: boolean;
}): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  if (!input.full_name.trim() || !input.position.trim()) {
    return { ok: false, error: "Full name and position are required." };
  }

  const payload = {
    full_name: input.full_name.trim(),
    position: input.position.trim(),
    department: input.department?.trim() || null,
    bio: input.bio?.trim() || null,
    photo_url: input.photo_url?.trim() || null,
    sort_order: Number.isFinite(input.sort_order) ? input.sort_order : 0,
    is_published: input.is_published,
  };

  if (input.id) {
    const { error } = await auth.supabase.from("staff").update(payload).eq("id", input.id);
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.session.id, `Updated staff profile "${payload.full_name}"`, "staff", input.id);
  } else {
    const { data, error } = await auth.supabase.from("staff").insert(payload).select("id").single();
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.session.id, `Added staff profile "${payload.full_name}"`, "staff", data?.id);
  }

  revalidatePath("/admin/staff");
  revalidatePath("/about");
  revalidatePath("/admin");
  return { ok: true };
}

export async function toggleStaffAction(id: string, isPublished: boolean): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.from("staff").update({ is_published: isPublished }).eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.session.id, `${isPublished ? "Published" : "Unpublished"} staff profile`, "staff", id);
  revalidatePath("/admin/staff");
  revalidatePath("/about");
  return { ok: true };
}

export async function deleteStaffAction(id: string): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.from("staff").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.session.id, "Deleted staff profile", "staff", id);
  revalidatePath("/admin/staff");
  revalidatePath("/about");
  return { ok: true };
}

// ============================================================================
// ACADEMIC PROGRAMMES
// ============================================================================
export async function upsertProgrammeAction(input: {
  id?: string;
  level_name: string;
  slug?: string;
  age_range?: string | null;
  overview: string;
  subjects: string[];
  objectives: string[];
  image_url?: string | null;
  sort_order: number;
  is_published: boolean;
}): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  if (!input.level_name.trim() || !input.overview.trim()) {
    return { ok: false, error: "Level name and overview are required." };
  }

  const slug = input.slug?.trim() ? slugify(input.slug) : slugify(input.level_name);
  const payload = {
    level_name: input.level_name.trim(),
    slug,
    age_range: input.age_range?.trim() || null,
    overview: input.overview.trim(),
    subjects: input.subjects.map((s) => s.trim()).filter(Boolean),
    objectives: input.objectives.map((s) => s.trim()).filter(Boolean),
    sort_order: Number.isFinite(input.sort_order) ? input.sort_order : 0,
    is_published: input.is_published,
  };

  if (input.id) {
    const { error } = await auth.supabase.from("academic_programmes").update(payload).eq("id", input.id);
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.session.id, `Updated programme "${payload.level_name}"`, "academic_programmes", input.id);
  } else {
    const { data, error } = await auth.supabase.from("academic_programmes").insert(payload).select("id").single();
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.session.id, `Created programme "${payload.level_name}"`, "academic_programmes", data?.id);
  }

  if (input.image_url !== undefined) {
    const db = createSupabaseAdminClient() ?? auth.supabase;
    const { data: ws } = await db
      .from("website_settings")
      .select("school_name, homepage_config")
      .eq("id", 1)
      .maybeSingle();
    const hc = (ws?.homepage_config as Record<string, unknown> | null) ?? {};
    const imgs = { ...((hc.programme_images ?? {}) as Record<string, string>) };
    if (input.image_url?.trim()) imgs[slug] = input.image_url.trim();
    else delete imgs[slug];
    await db
      .from("website_settings")
      .upsert(
        { id: 1, school_name: ws?.school_name || siteConfig.name, homepage_config: { ...hc, programme_images: imgs } },
        { onConflict: "id" },
      );
  }

  revalidatePath("/admin/programmes");
  revalidatePath("/academics");
  revalidatePath(`/academics/${slug}`);
  revalidatePath("/");
  return { ok: true };
}

export async function toggleProgrammeAction(id: string, isPublished: boolean): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.from("academic_programmes").update({ is_published: isPublished }).eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.session.id, `${isPublished ? "Published" : "Unpublished"} programme`, "academic_programmes", id);
  revalidatePath("/admin/programmes");
  revalidatePath("/academics");
  return { ok: true };
}

export async function deleteProgrammeAction(id: string): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.from("academic_programmes").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.session.id, "Deleted academic programme", "academic_programmes", id);
  revalidatePath("/admin/programmes");
  revalidatePath("/academics");
  return { ok: true };
}

// ============================================================================
// DOWNLOADS
// ============================================================================
export async function upsertDownloadAction(input: {
  id?: string;
  title: string;
  category: string;
  file_path: string;
  is_public: boolean;
}): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  if (!input.title.trim() || !input.file_path.trim()) {
    return { ok: false, error: "Title and document file/URL are required." };
  }

  const payload = {
    title: input.title.trim(),
    category: input.category.trim() || "General",
    file_path: input.file_path.trim(),
    is_public: input.is_public,
  };

  if (input.id) {
    const { error } = await auth.supabase.from("downloads").update(payload).eq("id", input.id);
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.session.id, `Updated download "${payload.title}"`, "downloads", input.id);
  } else {
    const { data, error } = await auth.supabase.from("downloads").insert(payload).select("id").single();
    if (error) return { ok: false, error: error.message };
    await logActivity(auth.supabase, auth.session.id, `Added download "${payload.title}"`, "downloads", data?.id);
  }

  revalidatePath("/admin/downloads");
  revalidatePath("/academics");
  return { ok: true };
}

export async function toggleDownloadAction(id: string, isPublic: boolean): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.from("downloads").update({ is_public: isPublic }).eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.session.id, `${isPublic ? "Published" : "Hidden"} download`, "downloads", id);
  revalidatePath("/admin/downloads");
  revalidatePath("/academics");
  return { ok: true };
}

export async function deleteDownloadAction(id: string): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin", "editor"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.from("downloads").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.session.id, "Deleted download", "downloads", id);
  revalidatePath("/admin/downloads");
  revalidatePath("/academics");
  return { ok: true };
}

// ============================================================================
// CONTACT ENQUIRIES
// ============================================================================
export async function markEnquiryReadAction(id: string, isRead: boolean): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.from("contact_messages").update({ is_read: isRead }).eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin/enquiries");
  revalidatePath("/admin");
  return { ok: true };
}

export async function updateEnquiryNotesAction(
  id: string,
  adminNotes: string,
  markReplied: boolean,
): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const updates: { admin_notes: string; is_read: boolean; replied_at?: string } = {
    admin_notes: adminNotes.trim(),
    is_read: true,
  };
  if (markReplied) updates.replied_at = new Date().toISOString();

  const { error } = await auth.supabase.from("contact_messages").update(updates).eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(
    auth.supabase,
    auth.session.id,
    markReplied ? "Marked contact enquiry replied" : "Updated enquiry notes",
    "contact_messages",
    id,
  );
  revalidatePath("/admin/enquiries");
  revalidatePath("/admin");
  return { ok: true };
}

export async function deleteEnquiryAction(id: string): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.from("contact_messages").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.session.id, "Deleted contact enquiry", "contact_messages", id);
  revalidatePath("/admin/enquiries");
  revalidatePath("/admin");
  return { ok: true };
}

// ============================================================================
// USERS & ROLES (SUPER ADMIN ONLY)
// ============================================================================
export async function inviteAdminUserAction(input: {
  email: string;
  fullName: string;
  roleName: AdminRole;
}): Promise<ActionResult> {
  const auth = await requireRole(["super_admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return { ok: false, error: "SUPABASE_SERVICE_ROLE_KEY is required to invite new admin users." };
  }

  const email = input.email.trim().toLowerCase();
  const fullName = input.fullName.trim();
  if (!email || !fullName) return { ok: false, error: "Full name and email are required." };

  const { data: roleRow, error: roleErr } = await adminClient
    .from("roles")
    .select("id")
    .eq("name", input.roleName)
    .single();
  if (roleErr || !roleRow) return { ok: false, error: "Invalid role selected." };

  const { data: inviteData, error: inviteErr } = await adminClient.auth.admin.inviteUserByEmail(email, {
    data: { full_name: fullName },
  });
  if (inviteErr || !inviteData.user) {
    return { ok: false, error: inviteErr?.message ?? "Failed to invite user." };
  }

  const { error: profErr } = await adminClient.from("profiles").insert({
    id: inviteData.user.id,
    full_name: fullName,
    email,
    role_id: roleRow.id,
    is_active: true,
  });
  if (profErr) return { ok: false, error: profErr.message };

  await logActivity(auth.supabase, auth.session.id, `Invited ${email} as ${input.roleName}`, "profiles", inviteData.user.id);
  revalidatePath("/admin/users");
  return { ok: true };
}

export async function updateUserRoleAction(userId: string, roleName: AdminRole): Promise<ActionResult> {
  const auth = await requireRole(["super_admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  if (userId === auth.session.id && roleName !== "super_admin") {
    return { ok: false, error: "You cannot demote your own Super Admin account." };
  }

  const { data: roleRow, error: roleErr } = await auth.supabase
    .from("roles")
    .select("id")
    .eq("name", roleName)
    .single();
  if (roleErr || !roleRow) return { ok: false, error: "Invalid role selected." };

  const { error } = await auth.supabase
    .from("profiles")
    .update({ role_id: roleRow.id })
    .eq("id", userId);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.session.id, `Changed user role to ${roleName}`, "profiles", userId);
  revalidatePath("/admin/users");
  return { ok: true };
}

export async function toggleUserActiveAction(userId: string, isActive: boolean): Promise<ActionResult> {
  const auth = await requireRole(["super_admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  if (userId === auth.session.id && !isActive) {
    return { ok: false, error: "You cannot deactivate your own account." };
  }

  const { error } = await auth.supabase
    .from("profiles")
    .update({ is_active: isActive })
    .eq("id", userId);
  if (error) return { ok: false, error: error.message };

  await logActivity(auth.supabase, auth.session.id, `${isActive ? "Activated" : "Deactivated"} user account`, "profiles", userId);
  revalidatePath("/admin/users");
  return { ok: true };
}

// ============================================================================
// SCHOOL INFO & WEBSITE SETTINGS
// ============================================================================
export async function updateSchoolInfoAction(schoolInfo: SchoolInfo): Promise<ActionResult> {
  const auth = await requireRole(["super_admin", "admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  const db = createSupabaseAdminClient() ?? auth.supabase;
  const { data: existing } = await db.from("website_settings").select("school_name").eq("id", 1).maybeSingle();
  const { data, error } = await db
    .from("website_settings")
    .upsert(
      { id: 1, school_name: existing?.school_name || siteConfig.name, school_info: schoolInfo },
      { onConflict: "id" },
    )
    .select("id");

  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0) {
    return { ok: false, error: "Permission denied saving school information. Check your admin role or SUPABASE_SERVICE_ROLE_KEY." };
  }

  await logActivity(auth.supabase, auth.session.id, "Updated school information", "website_settings", "1");
  revalidatePath("/admin/school-info");
  revalidateAllPublic();
  return { ok: true };
}

export async function updateWebsiteSettingsAction(input: {
  school_name: string;
  tagline: string;
  logo_url?: string;
  address: string;
  phone: string;
  email: string;
  whatsapp: string;
  office_hours: string;
  map_embed_url: string;
  socials: SchoolSocials;
  stats: SchoolStat[];
}): Promise<ActionResult> {
  const auth = await requireRole(["super_admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };

  if (!input.school_name.trim()) return { ok: false, error: "School name is required." };

  const db = createSupabaseAdminClient() ?? auth.supabase;
  const { data, error } = await db
    .from("website_settings")
    .upsert(
      {
        id: 1,
        school_name: input.school_name.trim(),
        tagline: input.tagline.trim(),
        logo_url: input.logo_url?.trim() || null,
        address: input.address.trim(),
        phone: input.phone.trim(),
        email: input.email.trim(),
        whatsapp: input.whatsapp.trim(),
        office_hours: input.office_hours.trim(),
        map_embed_url: input.map_embed_url.trim(),
        socials: input.socials,
        stats: input.stats,
      },
      { onConflict: "id" },
    )
    .select("id");

  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0) {
    return { ok: false, error: "Permission denied saving settings. Check your Super Admin role." };
  }

  await logActivity(auth.supabase, auth.session.id, "Updated website settings", "website_settings", "1");
  revalidatePath("/admin/settings");
  revalidateAllPublic();
  return { ok: true };
}


// ============================================================================
// DATA MAINTENANCE (SUPER ADMIN ONLY) — clear seeded / sample records
// ============================================================================
export async function purgeTablesAction(
  tables: PurgeableTable[],
  confirmation: string,
): Promise<ActionResult<{ cleared: string[] }>> {
  const auth = await requireRole(["super_admin"]);
  if ("error" in auth) return { ok: false, error: auth.error };
  if (confirmation !== "DELETE") return { ok: false, error: 'Type "DELETE" to confirm.' };

  const valid = tables.filter((t) => t in PURGEABLE_TABLES);
  if (valid.length === 0) return { ok: false, error: "Select at least one data set to clear." };

  // activity_log has no delete RLS policy, so prefer the service-role client.
  const client = createSupabaseAdminClient() ?? auth.supabase;
  // Clear news before categories to respect the foreign key.
  const order: PurgeableTable[] = [
    "news", "news_categories", "announcements", "events", "gallery_items", "staff",
    "academic_programmes", "downloads", "contact_messages", "admissions", "activity_log",
  ];
  const cleared: string[] = [];
  for (const t of order.filter((x) => valid.includes(x))) {
    const { error } = await client.from(t).delete().not("id", "is", null);
    if (error) return { ok: false, error: `Failed clearing ${t}: ${error.message}` };
    cleared.push(t);
  }

  if (!valid.includes("activity_log")) {
    await logActivity(auth.supabase, auth.session.id, `Cleared data: ${cleared.join(", ")}`, "maintenance");
  }
  revalidateAllPublic();
  return { ok: true, data: { cleared } };
}
