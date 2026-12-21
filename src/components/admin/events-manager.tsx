"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/form-controls";
import { Badge } from "@/components/ui/primitives";
import { AdminModal } from "@/components/admin/admin-modal";
import { FileUploadField } from "@/components/admin/file-upload-field";
import { deleteEventAction, toggleEventStatusAction, upsertEventAction } from "@/server/actions/admin";

export type AdminEventRow = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  location: string;
  starts_at: string;
  ends_at: string | null;
  cover_image: string | null;
  status: "draft" | "published";
};

export function EventsManager({ initialRows }: { initialRows: AdminEventRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminEventRow | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("published");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (r) => !q || r.title.toLowerCase().includes(q) || r.location.toLowerCase().includes(q),
    );
  }, [rows, query]);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setSlug("");
    setSummary("");
    setDescription("");
    setLocation("");
    setStartsAt("");
    setEndsAt("");
    setCoverImage("");
    setStatus("published");
    setModalOpen(true);
  };

  const openEdit = (row: AdminEventRow) => {
    setEditing(row);
    setTitle(row.title);
    setSlug(row.slug);
    setSummary(row.summary);
    setDescription(row.description);
    setLocation(row.location);
    setStartsAt(row.starts_at ? row.starts_at.slice(0, 16) : "");
    setEndsAt(row.ends_at ? row.ends_at.slice(0, 16) : "");
    setCoverImage(row.cover_image ?? "");
    setStatus(row.status);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await upsertEventAction({
        id: editing?.id,
        title,
        slug,
        summary,
        description,
        location,
        starts_at: startsAt,
        ends_at: endsAt || null,
        cover_image: coverImage || null,
        status,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(editing ? "Event updated" : "Event created");
      setModalOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (row: AdminEventRow) => {
    const next = row.status === "published" ? "draft" : "published";
    const res = await toggleEventStatusAction(row.id, next);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: next } : r)));
    toast.success(`Event set to ${next}`);
    router.refresh();
  };

  const remove = async (row: AdminEventRow) => {
    if (!window.confirm(`Delete event "${row.title}"?`)) return;
    const res = await deleteEventAction(row.id);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== row.id));
    toast.success("Event deleted");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl">Manage Events</h1>
          <p className="mt-1 text-sm text-muted">Schedule school events, open days, and calendar dates.</p>
        </div>
        <Button type="button" variant="gold" size="sm" onClick={openCreate}>
          <Plus className="size-4" /> New Event
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search events…" className="min-h-11 pl-10" />
      </div>

      <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead className="border-b border-line bg-bg text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-5 py-3.5">Event</th>
              <th className="px-5 py-3.5">Date & Time</th>
              <th className="px-5 py-3.5">Location</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-muted">No events scheduled yet.</td>
              </tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.id} className="hover:bg-bg/60">
                  <td className="px-5 py-4 font-semibold text-primary">{r.title}</td>
                  <td className="px-5 py-4 text-xs text-muted">
                    {format(new Date(r.starts_at), "EEE, d MMM yyyy • HH:mm")}
                  </td>
                  <td className="px-5 py-4 text-muted">{r.location}</td>
                  <td className="px-5 py-4">
                    <button type="button" onClick={() => toggleStatus(r)}>
                      <Badge tone={r.status === "published" ? "gold" : "navy"}>{r.status}</Badge>
                    </button>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button type="button" onClick={() => openEdit(r)} className="rounded-lg p-2 text-muted hover:bg-primary/5 hover:text-primary" aria-label={`Edit ${r.title}`}>
                        <Pencil className="size-4" />
                      </button>
                      <button type="button" onClick={() => remove(r)} className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${r.title}`}>
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AdminModal open={modalOpen} title={editing ? "Edit Event" : "New Event"} onClose={() => setModalOpen(false)} maxWidth="max-w-3xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Title *</label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} required className="min-h-11" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">URL Slug</label>
              <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="auto-generated" className="min-h-11" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Location *</label>
              <Input value={location} onChange={(e) => setLocation(e.target.value)} required className="min-h-11" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Status</label>
              <Select value={status} onChange={(e) => setStatus(e.target.value as "draft" | "published")} className="min-h-11">
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </Select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Starts At *</label>
              <Input type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} required className="min-h-11" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Ends At (optional)</label>
              <Input type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className="min-h-11" />
            </div>
          </div>
          <FileUploadField label="Cover Image" value={coverImage} onChange={setCoverImage} folder="events" accept="image/*" />
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">Summary *</label>
            <Textarea value={summary} onChange={(e) => setSummary(e.target.value)} required className="min-h-20" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">Full Description *</label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} required className="min-h-36" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="gold" size="sm" disabled={saving}>
              {saving ? "Saving…" : editing ? "Save Changes" : "Create Event"}
            </Button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
