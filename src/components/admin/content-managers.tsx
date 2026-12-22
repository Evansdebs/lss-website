"use client";
import { useState } from "react";
import { format } from "date-fns";
import { Tags, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form-controls";
import { AdminModal } from "@/components/admin/admin-modal";
import { parseImageStyle } from "@/lib/image-style";
import {
  ResourceManager, StatusPill, type FormValues, type ResourceManagerProps, type Row,
} from "@/components/admin/resource-manager";
import {
  createNewsCategoryAction, deleteAnnouncementAction, deleteDownloadAction, deleteEventAction,
  deleteGalleryItemAction, deleteNewsAction, deleteNewsCategoryAction, deleteProgrammeAction, deleteStaffAction,
  toggleAnnouncementAction, toggleDownloadAction, toggleEventStatusAction, toggleGalleryItemAction,
  toggleNewsStatusAction, toggleProgrammeAction, toggleStaffAction, upsertAnnouncementAction,
  upsertDownloadAction, upsertEventAction, upsertGalleryItemAction, upsertNewsAction,
  upsertProgrammeAction, upsertStaffAction,
} from "@/server/actions/admin";
import {
  deleteCalendarItemAction, deleteFaqAction, deleteTestimonialAction,
  toggleCalendarItemAction, toggleFaqAction, toggleTestimonialAction,
  upsertCalendarItemAction, upsertFaqAction, upsertTestimonialAction,
} from "@/server/actions/admin-suite";

export type ContentModuleKey =
  | "news" | "announcements" | "events" | "gallery" | "staff" | "programmes" | "downloads"
  | "calendar" | "faqs" | "testimonials";

export type Category = { id: number; name: string; slug: string };

const s = (v: unknown) => (v == null ? "" : String(v));
const b = (v: unknown) => Boolean(v);
const toLocalInput = (iso: unknown) => {
  if (!iso) return "";
  const d = new Date(String(iso));
  return Number.isNaN(d.getTime()) ? "" : format(d, "yyyy-MM-dd'T'HH:mm");
};
const fromLocalInput = (v: unknown) => (v ? new Date(String(v)).toISOString() : null);
const fmt = (iso: unknown, pattern = "d MMM yyyy") => (iso ? format(new Date(String(iso)), pattern) : "—");
const lines = (v: unknown) => String(v ?? "").split("\n").map((x) => x.trim()).filter(Boolean);
const arr = (v: unknown) => (Array.isArray(v) ? (v as string[]) : []);

const Title = ({ children, sub }: { children: React.ReactNode; sub?: React.ReactNode }) => (
  <div className="min-w-0">
    <p className="truncate font-semibold text-primary">{children}</p>
    {sub && <p className="truncate text-xs text-muted">{sub}</p>}
  </div>
);

const Thumb = ({ src }: { src: unknown }) => {
  const clean = src ? parseImageStyle(String(src)).src : "";
  return clean ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={clean} alt="" className="size-10 rounded-lg border border-line object-cover" />
  ) : (
    <div className="size-10 rounded-lg border border-dashed border-line bg-bg" />
  );
};

function buildConfig(module: ContentModuleKey, categories: Category[]): Omit<ResourceManagerProps, "rows" | "toolbarExtra"> {
  switch (module) {
    case "news":
      return {
        heading: "Manage News",
        description: "Write, schedule, feature, and publish school news articles.",
        itemLabel: "Article",
        fields: [
          { name: "title", label: "Title", type: "text", required: true, full: true },
          { name: "slug", label: "URL slug", type: "text", hint: "Leave blank to generate from the title." },
          {
            name: "category_id", label: "Category", type: "select",
            options: [{ value: "", label: "— None —" }, ...categories.map((c) => ({ value: String(c.id), label: c.name }))],
          },
          { name: "excerpt", label: "Excerpt", type: "textarea", required: true, rows: 2 },
          { name: "body", label: "Body", type: "textarea", required: true, rows: 10, hint: "Separate paragraphs with a blank line." },
          { name: "cover_image", label: "Cover image", type: "file", folder: "news" },
          { name: "status", label: "Status", type: "select", options: [{ value: "draft", label: "Draft" }, { value: "published", label: "Published" }] },
          { name: "published_at", label: "Publish date", type: "datetime", hint: "Optional — defaults to now when published." },
          { name: "is_featured", label: "Feature this article on the homepage", type: "checkbox", full: true },
        ],
        emptyForm: { title: "", slug: "", category_id: "", excerpt: "", body: "", cover_image: "", status: "draft", published_at: "", is_featured: false },
        toForm: (r) => ({
          title: s(r.title), slug: s(r.slug), category_id: s(r.category_id), excerpt: s(r.excerpt), body: s(r.body),
          cover_image: s(r.cover_image), status: s(r.status) || "draft", published_at: toLocalInput(r.published_at), is_featured: b(r.is_featured),
        }),
        onSave: (v: FormValues, id?: string) =>
          upsertNewsAction({
            id, title: s(v.title), slug: s(v.slug), excerpt: s(v.excerpt), body: s(v.body), cover_image: s(v.cover_image),
            category_id: v.category_id ? Number(v.category_id) : null, is_featured: b(v.is_featured),
            status: v.status === "published" ? "published" : "draft", published_at: fromLocalInput(v.published_at),
          }),
        onDelete: deleteNewsAction,
        toggle: {
          isOn: (r) => r.status === "published", onLabel: "Publish", offLabel: "Unpublish",
          action: (id, next) => toggleNewsStatusAction(id, next ? "published" : "draft"),
        },
        columns: [
          { label: "Article", render: (r) => <div className="flex items-center gap-3"><Thumb src={r.cover_image} /><Title sub={`/news/${s(r.slug)}`}>{s(r.title)}{b(r.is_featured) && " ★"}</Title></div>, sortValue: (r) => s(r.title).toLowerCase() },
          { label: "Category", render: (r) => <span className="text-muted">{categories.find((c) => c.id === Number(r.category_id))?.name ?? "—"}</span> },
          { label: "Date", render: (r) => <span className="text-xs text-muted">{fmt(r.published_at ?? r.created_at)}</span>, sortValue: (r) => s(r.published_at ?? r.created_at) },
          { label: "Status", render: (r) => <StatusPill on={r.status === "published"} onText="Published" offText="Draft" /> },
        ],
        searchText: (r) => `${s(r.title)} ${s(r.excerpt)} ${s(r.slug)}`,
        filters: {
          label: "status",
          options: [
            { value: "published", label: "Published" }, { value: "draft", label: "Draft" }, { value: "featured", label: "Featured" },
            ...categories.map((c) => ({ value: `cat:${c.id}`, label: `Category: ${c.name}` })),
          ],
          match: (r, v) => (v === "featured" ? b(r.is_featured) : v.startsWith("cat:") ? String(r.category_id) === v.slice(4) : r.status === v),
        },
        csv: {
          filename: "news",
          columns: [
            { header: "Title", value: (r) => r.title }, { header: "Slug", value: (r) => r.slug }, { header: "Status", value: (r) => r.status },
            { header: "Featured", value: (r) => (r.is_featured ? "Yes" : "No") }, { header: "Published At", value: (r) => r.published_at },
          ],
        },
      };

    case "announcements":
      return {
        heading: "Manage Announcements",
        description: "Control the rotating announcement bar shown at the top of every page. Schedule start/end dates and priority.",
        itemLabel: "Announcement",
        fields: [
          { name: "message", label: "Message", type: "text", required: true, full: true },
          { name: "link_url", label: "Link (optional)", type: "text", placeholder: "/admissions or https://…" },
          { name: "priority", label: "Priority", type: "number", hint: "Higher numbers show first." },
          { name: "starts_at", label: "Starts at", type: "datetime" },
          { name: "ends_at", label: "Ends at", type: "datetime" },
          { name: "is_active", label: "Active", type: "checkbox", full: true },
        ],
        emptyForm: { message: "", link_url: "", priority: "0", starts_at: "", ends_at: "", is_active: true },
        toForm: (r) => ({
          message: s(r.message), link_url: s(r.link_url), priority: s(r.priority ?? 0),
          starts_at: toLocalInput(r.starts_at), ends_at: toLocalInput(r.ends_at), is_active: b(r.is_active),
        }),
        onSave: (v, id) =>
          upsertAnnouncementAction({
            id, message: s(v.message), link_url: s(v.link_url), priority: Number(v.priority) || 0, is_active: b(v.is_active),
            starts_at: fromLocalInput(v.starts_at), ends_at: fromLocalInput(v.ends_at),
          }),
        onDelete: deleteAnnouncementAction,
        toggle: { isOn: (r) => b(r.is_active), onLabel: "Activate", offLabel: "Pause", action: toggleAnnouncementAction },
        columns: [
          { label: "Message", render: (r) => <Title sub={s(r.link_url) || undefined}>{s(r.message)}</Title>, sortValue: (r) => s(r.message).toLowerCase() },
          { label: "Priority", render: (r) => s(r.priority), sortValue: (r) => Number(r.priority) || 0 },
          { label: "Schedule", render: (r) => <span className="text-xs text-muted">{r.starts_at || r.ends_at ? `${fmt(r.starts_at)} → ${fmt(r.ends_at)}` : "Always"}</span> },
          {
            label: "Status",
            render: (r) => {
              const expired = r.ends_at && new Date(String(r.ends_at)) < new Date();
              return expired ? <StatusPill on={false} onText="" offText="Expired" /> : <StatusPill on={b(r.is_active)} onText="Active" offText="Paused" />;
            },
          },
        ],
        searchText: (r) => `${s(r.message)} ${s(r.link_url)}`,
        filters: {
          label: "status",
          options: [{ value: "active", label: "Active" }, { value: "paused", label: "Paused" }],
          match: (r, v) => (v === "active" ? b(r.is_active) : !b(r.is_active)),
        },
      };

    case "events":
      return {
        heading: "Manage Events",
        description: "Schedule open days, celebrations, PTA meetings, and other school events.",
        itemLabel: "Event",
        fields: [
          { name: "title", label: "Title", type: "text", required: true, full: true },
          { name: "slug", label: "URL slug", type: "text", hint: "Leave blank to generate from the title." },
          { name: "location", label: "Location", type: "text", required: true },
          { name: "starts_at", label: "Starts", type: "datetime", required: true },
          { name: "ends_at", label: "Ends", type: "datetime" },
          { name: "summary", label: "Short summary", type: "textarea", rows: 2 },
          { name: "description", label: "Full description", type: "textarea", rows: 6 },
          { name: "cover_image", label: "Cover image", type: "file", folder: "events" },
          { name: "status", label: "Status", type: "select", options: [{ value: "published", label: "Published" }, { value: "draft", label: "Draft" }] },
        ],
        emptyForm: { title: "", slug: "", location: "", starts_at: "", ends_at: "", summary: "", description: "", cover_image: "", status: "published" },
        toForm: (r) => ({
          title: s(r.title), slug: s(r.slug), location: s(r.location), starts_at: toLocalInput(r.starts_at), ends_at: toLocalInput(r.ends_at),
          summary: s(r.summary), description: s(r.description), cover_image: s(r.cover_image), status: s(r.status) || "published",
        }),
        onSave: (v, id) =>
          upsertEventAction({
            id, title: s(v.title), slug: s(v.slug), summary: s(v.summary), description: s(v.description), location: s(v.location),
            starts_at: s(v.starts_at), ends_at: s(v.ends_at) || null, cover_image: s(v.cover_image),
            status: v.status === "draft" ? "draft" : "published",
          }),
        onDelete: deleteEventAction,
        toggle: {
          isOn: (r) => r.status === "published", onLabel: "Publish", offLabel: "Unpublish",
          action: (id, next) => toggleEventStatusAction(id, next ? "published" : "draft"),
        },
        columns: [
          { label: "Event", render: (r) => <div className="flex items-center gap-3"><Thumb src={r.cover_image} /><Title sub={s(r.location)}>{s(r.title)}</Title></div>, sortValue: (r) => s(r.title).toLowerCase() },
          { label: "When", render: (r) => <span className="text-xs text-muted">{fmt(r.starts_at, "d MMM yyyy, HH:mm")}</span>, sortValue: (r) => s(r.starts_at) },
          {
            label: "Timing",
            render: (r) => {
              const upcoming = new Date(String(r.starts_at)) >= new Date();
              return <span className={upcoming ? "text-xs font-semibold text-emerald-700" : "text-xs text-muted"}>{upcoming ? "Upcoming" : "Past"}</span>;
            },
          },
          { label: "Status", render: (r) => <StatusPill on={r.status === "published"} onText="Published" offText="Draft" /> },
        ],
        searchText: (r) => `${s(r.title)} ${s(r.location)} ${s(r.summary)}`,
        filters: {
          label: "timing",
          options: [
            { value: "upcoming", label: "Upcoming" }, { value: "past", label: "Past" },
            { value: "published", label: "Published" }, { value: "draft", label: "Draft" },
          ],
          match: (r, v) => {
            const upcoming = new Date(String(r.starts_at)) >= new Date();
            if (v === "upcoming") return upcoming;
            if (v === "past") return !upcoming;
            return r.status === v;
          },
        },
        csv: {
          filename: "events",
          columns: [
            { header: "Title", value: (r) => r.title }, { header: "Location", value: (r) => r.location },
            { header: "Starts", value: (r) => r.starts_at }, { header: "Ends", value: (r) => r.ends_at }, { header: "Status", value: (r) => r.status },
          ],
        },
      };

    case "gallery":
      return {
        heading: "Manage Gallery",
        description: "Upload and organise campus photos and video highlights. Lower sort order shows first.",
        itemLabel: "Media Item",
        fields: [
          { name: "title", label: "Title", type: "text", required: true },
          { name: "media_type", label: "Type", type: "select", options: [{ value: "image", label: "Photo" }, { value: "video", label: "Video" }] },
          { name: "category", label: "Category", type: "text", placeholder: "Campus, Academics, Sports, Student Life…" },
          { name: "sort_order", label: "Sort order", type: "number" },
          { name: "storage_path", label: "Media file", type: "file", folder: "gallery", accept: "image/*,video/mp4,video/webm", required: true },
          { name: "alt_text", label: "Alt text (accessibility)", type: "text", full: true },
          { name: "caption", label: "Caption", type: "textarea", rows: 2 },
          { name: "is_published", label: "Visible on website", type: "checkbox", full: true },
        ],
        emptyForm: { title: "", media_type: "image", category: "Campus", sort_order: "0", storage_path: "", alt_text: "", caption: "", is_published: true },
        toForm: (r) => ({
          title: s(r.title), media_type: s(r.media_type) || "image", category: s(r.category), sort_order: s(r.sort_order ?? 0),
          storage_path: s(r.storage_path), alt_text: s(r.alt_text), caption: s(r.caption), is_published: b(r.is_published),
        }),
        onSave: (v, id) =>
          upsertGalleryItemAction({
            id, media_type: v.media_type === "video" ? "video" : "image", title: s(v.title), caption: s(v.caption),
            alt_text: s(v.alt_text), category: s(v.category), storage_path: s(v.storage_path),
            sort_order: Number(v.sort_order) || 0, is_published: b(v.is_published),
          }),
        onDelete: deleteGalleryItemAction,
        toggle: { isOn: (r) => b(r.is_published), onLabel: "Show", offLabel: "Hide", action: toggleGalleryItemAction },
        columns: [
          { label: "Media", render: (r) => <div className="flex items-center gap-3">{r.media_type === "video" ? <div className="grid size-10 place-items-center rounded-lg bg-primary text-[10px] font-bold text-white">VIDEO</div> : <Thumb src={r.storage_path} />}<Title sub={s(r.caption) || undefined}>{s(r.title)}</Title></div>, sortValue: (r) => s(r.title).toLowerCase() },
          { label: "Category", render: (r) => <span className="text-muted">{s(r.category)}</span>, sortValue: (r) => s(r.category) },
          { label: "Order", render: (r) => s(r.sort_order), sortValue: (r) => Number(r.sort_order) || 0 },
          { label: "Status", render: (r) => <StatusPill on={b(r.is_published)} onText="Visible" offText="Hidden" /> },
        ],
        searchText: (r) => `${s(r.title)} ${s(r.caption)} ${s(r.category)}`,
        filters: {
          label: "type",
          options: [{ value: "image", label: "Photos" }, { value: "video", label: "Videos" }, { value: "hidden", label: "Hidden" }],
          match: (r, v) => (v === "hidden" ? !b(r.is_published) : r.media_type === v),
        },
      };

    case "staff":
      return {
        heading: "Manage Staff Profiles",
        description: "Publish leadership and teaching staff profiles (only with staff consent).",
        itemLabel: "Staff Profile",
        fields: [
          { name: "full_name", label: "Full name", type: "text", required: true },
          { name: "position", label: "Position", type: "text", required: true },
          { name: "department", label: "Department", type: "text", placeholder: "Leadership, Primary, JHS…" },
          { name: "sort_order", label: "Sort order", type: "number" },
          { name: "photo_url", label: "Photo", type: "file", folder: "staff" },
          { name: "bio", label: "Short bio", type: "textarea", rows: 4 },
          { name: "is_published", label: "Show on website", type: "checkbox", full: true },
        ],
        emptyForm: { full_name: "", position: "", department: "", sort_order: "0", photo_url: "", bio: "", is_published: true },
        toForm: (r) => ({
          full_name: s(r.full_name), position: s(r.position), department: s(r.department), sort_order: s(r.sort_order ?? 0),
          photo_url: s(r.photo_url), bio: s(r.bio), is_published: b(r.is_published),
        }),
        onSave: (v, id) =>
          upsertStaffAction({
            id, full_name: s(v.full_name), position: s(v.position), department: s(v.department), bio: s(v.bio),
            photo_url: s(v.photo_url), sort_order: Number(v.sort_order) || 0, is_published: b(v.is_published),
          }),
        onDelete: deleteStaffAction,
        toggle: { isOn: (r) => b(r.is_published), onLabel: "Publish", offLabel: "Unpublish", action: toggleStaffAction },
        columns: [
          { label: "Name", render: (r) => <div className="flex items-center gap-3"><Thumb src={r.photo_url} /><Title sub={s(r.position)}>{s(r.full_name)}</Title></div>, sortValue: (r) => s(r.full_name).toLowerCase() },
          { label: "Department", render: (r) => <span className="text-muted">{s(r.department) || "—"}</span>, sortValue: (r) => s(r.department) },
          { label: "Order", render: (r) => s(r.sort_order), sortValue: (r) => Number(r.sort_order) || 0 },
          { label: "Status", render: (r) => <StatusPill on={b(r.is_published)} onText="Published" offText="Hidden" /> },
        ],
        searchText: (r) => `${s(r.full_name)} ${s(r.position)} ${s(r.department)}`,
        csv: {
          filename: "staff",
          columns: [
            { header: "Name", value: (r) => r.full_name }, { header: "Position", value: (r) => r.position },
            { header: "Department", value: (r) => r.department }, { header: "Published", value: (r) => (r.is_published ? "Yes" : "No") },
          ],
        },
      };

    case "programmes":
      return {
        heading: "Manage Academic Programmes",
        description: "Manage educational levels, subjects, and learning objectives shown on the Academics pages.",
        itemLabel: "Programme",
        fields: [
          { name: "level_name", label: "Level name", type: "text", required: true },
          { name: "age_range", label: "Age range / classes", type: "text", placeholder: "Ages 4–5 or Basic 1–6" },
          { name: "slug", label: "URL slug", type: "text", hint: "Leave blank to generate from the name." },
          { name: "sort_order", label: "Sort order", type: "number" },
          { name: "image_url", label: "Cover image", type: "file", folder: "programmes" },
          { name: "overview", label: "Overview", type: "textarea", required: true, rows: 4 },
          { name: "subjects", label: "Subjects", type: "list", rows: 5 },
          { name: "objectives", label: "Learning objectives", type: "list", rows: 5 },
          { name: "is_published", label: "Show on website", type: "checkbox", full: true },
        ],
        emptyForm: { level_name: "", age_range: "", slug: "", sort_order: "0", image_url: "", overview: "", subjects: "", objectives: "", is_published: true },
        toForm: (r) => ({
          level_name: s(r.level_name), age_range: s(r.age_range), slug: s(r.slug), sort_order: s(r.sort_order ?? 0),
          image_url: s(r.image_url), overview: s(r.overview), subjects: arr(r.subjects).join("\n"), objectives: arr(r.objectives).join("\n"), is_published: b(r.is_published),
        }),
        onSave: (v, id) =>
          upsertProgrammeAction({
            id, level_name: s(v.level_name), slug: s(v.slug), age_range: s(v.age_range), image_url: s(v.image_url), overview: s(v.overview),
            subjects: lines(v.subjects), objectives: lines(v.objectives), sort_order: Number(v.sort_order) || 0, is_published: b(v.is_published),
          }),
        onDelete: deleteProgrammeAction,
        toggle: { isOn: (r) => b(r.is_published), onLabel: "Publish", offLabel: "Unpublish", action: toggleProgrammeAction },
        columns: [
          { label: "Programme", render: (r) => <div className="flex items-center gap-3"><Thumb src={r.image_url} /><Title sub={s(r.age_range) || undefined}>{s(r.level_name)}</Title></div>, sortValue: (r) => s(r.level_name).toLowerCase() },
          { label: "Subjects", render: (r) => <span className="text-muted">{arr(r.subjects).length}</span> },
          { label: "Order", render: (r) => s(r.sort_order), sortValue: (r) => Number(r.sort_order) || 0 },
          { label: "Status", render: (r) => <StatusPill on={b(r.is_published)} onText="Published" offText="Hidden" /> },
        ],
        searchText: (r) => `${s(r.level_name)} ${s(r.age_range)} ${s(r.overview)}`,
      };

    case "downloads":
      return {
        heading: "Manage Downloads",
        description: "Upload prospectuses, academic calendars, fee schedules, and forms for parents.",
        itemLabel: "Document",
        fields: [
          { name: "title", label: "Title", type: "text", required: true },
          { name: "category", label: "Category", type: "text", placeholder: "Admissions, Academics, Fees…" },
          { name: "file_path", label: "Document", type: "file", folder: "downloads", accept: ".pdf,.doc,.docx,image/*", previewType: "file", required: true },
          { name: "is_public", label: "Publicly downloadable", type: "checkbox", full: true },
        ],
        emptyForm: { title: "", category: "General", file_path: "", is_public: true },
        toForm: (r) => ({ title: s(r.title), category: s(r.category), file_path: s(r.file_path), is_public: b(r.is_public) }),
        onSave: (v, id) =>
          upsertDownloadAction({ id, title: s(v.title), category: s(v.category), file_path: s(v.file_path), is_public: b(v.is_public) }),
        onDelete: deleteDownloadAction,
        toggle: { isOn: (r) => b(r.is_public), onLabel: "Publish", offLabel: "Hide", action: toggleDownloadAction },
        columns: [
          { label: "Document", render: (r) => <Title sub={<a href={s(r.file_path)} target="_blank" rel="noopener noreferrer" className="underline">Open file</a>}>{s(r.title)}</Title>, sortValue: (r) => s(r.title).toLowerCase() },
          { label: "Category", render: (r) => <span className="text-muted">{s(r.category)}</span>, sortValue: (r) => s(r.category) },
          { label: "Added", render: (r) => <span className="text-xs text-muted">{fmt(r.created_at)}</span>, sortValue: (r) => s(r.created_at) },
          { label: "Status", render: (r) => <StatusPill on={b(r.is_public)} onText="Public" offText="Hidden" /> },
        ],
        searchText: (r) => `${s(r.title)} ${s(r.category)}`,
      };

    case "calendar":
      return {
        heading: "Academic Calendar",
        description: "Manage academic terms, reopening/vacation dates, exams, PTA meetings, and holidays.",
        itemLabel: "Calendar Item",
        fields: [
          { name: "title", label: "Title", type: "text", required: true, full: true },
          {
            name: "category", label: "Category", type: "select",
            options: [
              { value: "term", label: "Term Date" }, { value: "exam", label: "Examination" },
              { value: "pta", label: "PTA Meeting" }, { value: "holiday", label: "Holiday" }, { value: "activity", label: "School Activity" },
            ],
          },
          { name: "starts_at", label: "Start Date", type: "date", required: true },
          { name: "ends_at", label: "End Date (optional)", type: "date" },
          { name: "description", label: "Description", type: "textarea", rows: 3 },
          { name: "is_published", label: "Show on public calendar", type: "checkbox", full: true },
        ],
        emptyForm: { title: "", category: "term", starts_at: "", ends_at: "", description: "", is_published: true },
        toForm: (r) => ({
          title: s(r.title), category: s(r.category) || "term", starts_at: s(r.starts_at), ends_at: s(r.ends_at),
          description: s(r.description), is_published: b(r.is_published),
        }),
        onSave: (v, id) =>
          upsertCalendarItemAction({
            id, title: s(v.title), category: (s(v.category) || "term") as "term" | "exam" | "pta" | "holiday" | "activity",
            starts_at: s(v.starts_at), ends_at: s(v.ends_at) || null, description: s(v.description), is_published: b(v.is_published),
          }),
        onDelete: deleteCalendarItemAction,
        toggle: { isOn: (r) => b(r.is_published), onLabel: "Publish", offLabel: "Hide", action: toggleCalendarItemAction },
        columns: [
          { label: "Event / Term", render: (r) => <Title sub={s(r.description) || undefined}>{s(r.title)}</Title>, sortValue: (r) => s(r.title).toLowerCase() },
          { label: "Category", render: (r) => <span className="capitalize text-muted">{s(r.category)}</span> },
          { label: "Dates", render: (r) => <span className="text-xs text-muted">{s(r.starts_at)}{r.ends_at ? ` → ${s(r.ends_at)}` : ""}</span>, sortValue: (r) => s(r.starts_at) },
          { label: "Status", render: (r) => <StatusPill on={b(r.is_published)} onText="Published" offText="Hidden" /> },
        ],
        searchText: (r) => `${s(r.title)} ${s(r.category)} ${s(r.description)}`,
      };

    case "faqs":
      return {
        heading: "FAQ Management",
        description: "Create, categorise, reorder, and publish frequently asked questions.",
        itemLabel: "FAQ",
        fields: [
          { name: "question", label: "Question", type: "text", required: true, full: true },
          { name: "category", label: "Category", type: "text", placeholder: "Admissions, Academics, Fees…" },
          { name: "sort_order", label: "Sort order", type: "number" },
          { name: "answer", label: "Answer", type: "textarea", required: true, rows: 5 },
          { name: "is_published", label: "Show on public website", type: "checkbox", full: true },
        ],
        emptyForm: { question: "", category: "General", sort_order: "0", answer: "", is_published: true },
        toForm: (r) => ({
          question: s(r.question), category: s(r.category), sort_order: s(r.sort_order ?? 0), answer: s(r.answer), is_published: b(r.is_published),
        }),
        onSave: (v, id) =>
          upsertFaqAction({
            id, question: s(v.question), answer: s(v.answer), category: s(v.category), sort_order: Number(v.sort_order) || 0, is_published: b(v.is_published),
          }),
        onDelete: deleteFaqAction,
        toggle: { isOn: (r) => b(r.is_published), onLabel: "Publish", offLabel: "Hide", action: toggleFaqAction },
        columns: [
          { label: "Question", render: (r) => <Title sub={s(r.answer)}>{s(r.question)}</Title>, sortValue: (r) => s(r.question).toLowerCase() },
          { label: "Category", render: (r) => <span className="text-muted">{s(r.category)}</span> },
          { label: "Order", render: (r) => s(r.sort_order), sortValue: (r) => Number(r.sort_order) || 0 },
          { label: "Status", render: (r) => <StatusPill on={b(r.is_published)} onText="Published" offText="Hidden" /> },
        ],
        searchText: (r) => `${s(r.question)} ${s(r.answer)} ${s(r.category)}`,
      };

    case "testimonials":
      return {
        heading: "Testimonials",
        description: "Manage parent and alumni testimonials, profile photos, and homepage featuring.",
        itemLabel: "Testimonial",
        fields: [
          { name: "author_name", label: "Author Name", type: "text", required: true },
          { name: "author_role", label: "Role (e.g. Parent, Alumnus)", type: "text", required: true },
          { name: "sort_order", label: "Sort order", type: "number" },
          { name: "photo_url", label: "Profile Photo", type: "file", folder: "testimonials" },
          { name: "quote", label: "Testimonial Quote", type: "textarea", required: true, rows: 4 },
          { name: "is_featured", label: "Feature on homepage", type: "checkbox" },
          { name: "is_published", label: "Published", type: "checkbox" },
        ],
        emptyForm: { author_name: "", author_role: "Parent", sort_order: "0", photo_url: "", quote: "", is_featured: false, is_published: true },
        toForm: (r) => ({
          author_name: s(r.author_name), author_role: s(r.author_role), sort_order: s(r.sort_order ?? 0),
          photo_url: s(r.photo_url), quote: s(r.quote), is_featured: b(r.is_featured), is_published: b(r.is_published),
        }),
        onSave: (v, id) =>
          upsertTestimonialAction({
            id, author_name: s(v.author_name), author_role: s(v.author_role), quote: s(v.quote),
            photo_url: s(v.photo_url), is_featured: b(v.is_featured), is_published: b(v.is_published), sort_order: Number(v.sort_order) || 0,
          }),
        onDelete: deleteTestimonialAction,
        toggle: { isOn: (r) => b(r.is_published), onLabel: "Publish", offLabel: "Hide", action: toggleTestimonialAction },
        columns: [
          { label: "Author", render: (r) => <div className="flex items-center gap-3"><Thumb src={r.photo_url} /><Title sub={s(r.author_role)}>{s(r.author_name)}{b(r.is_featured) && " ★"}</Title></div> },
          { label: "Quote", render: (r) => <p className="max-w-md truncate text-muted">{s(r.quote)}</p> },
          { label: "Status", render: (r) => <StatusPill on={b(r.is_published)} onText="Published" offText="Hidden" /> },
        ],
        searchText: (r) => `${s(r.author_name)} ${s(r.author_role)} ${s(r.quote)}`,
      };
  }
}

function CategoryManager({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createNewsCategoryAction(name);
    if (!res.ok) return toast.error(res.error);
    toast.success("Category added");
    setName("");
    router.refresh();
  };
  const remove = async (c: Category) => {
    if (!window.confirm(`Delete category "${c.name}"? Articles in it will become uncategorised.`)) return;
    const res = await deleteNewsCategoryAction(c.id);
    if (!res.ok) return toast.error(res.error);
    toast.success("Category deleted");
    router.refresh();
  };

  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Tags className="size-4" /> Categories ({categories.length})
      </Button>
      <AdminModal open={open} title="News Categories" onClose={() => setOpen(false)}>
        <form onSubmit={add} className="flex gap-2">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="New category name…" className="min-h-11 text-sm" />
          <Button type="submit" variant="gold" size="sm">Add</Button>
        </form>
        <ul className="mt-4 divide-y divide-line text-sm">
          {categories.length === 0 && <li className="py-3 text-muted">No categories yet.</li>}
          {categories.map((c) => (
            <li key={c.id} className="flex items-center justify-between py-2.5">
              <span className="font-medium text-primary">{c.name} <span className="text-xs text-muted">/{c.slug}</span></span>
              <button type="button" onClick={() => remove(c)} className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${c.name}`}>
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      </AdminModal>
    </>
  );
}

export function ContentModule({ module, rows, categories = [] }: { module: ContentModuleKey; rows: Row[]; categories?: Category[] }) {
  const cfg = buildConfig(module, categories);
  return (
    <ResourceManager
      {...cfg}
      rows={rows}
      toolbarExtra={module === "news" ? <CategoryManager categories={categories} /> : undefined}
    />
  );
}
