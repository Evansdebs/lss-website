"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/form-controls";
import { Badge } from "@/components/ui/primitives";
import { AdminModal } from "@/components/admin/admin-modal";
import {
  deleteAnnouncementAction,
  toggleAnnouncementAction,
  upsertAnnouncementAction,
} from "@/server/actions/admin";

export type AdminAnnouncementRow = {
  id: string;
  message: string;
  link_url: string | null;
  priority: number;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
};

export function AnnouncementsManager({ initialRows }: { initialRows: AdminAnnouncementRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminAnnouncementRow | null>(null);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [priority, setPriority] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");

  const openCreate = () => {
    setEditing(null);
    setMessage("");
    setLinkUrl("");
    setPriority("0");
    setIsActive(true);
    setStartsAt("");
    setEndsAt("");
    setModalOpen(true);
  };

  const openEdit = (row: AdminAnnouncementRow) => {
    setEditing(row);
    setMessage(row.message);
    setLinkUrl(row.link_url ?? "");
    setPriority(String(row.priority ?? 0));
    setIsActive(row.is_active);
    setStartsAt(row.starts_at ? row.starts_at.slice(0, 16) : "");
    setEndsAt(row.ends_at ? row.ends_at.slice(0, 16) : "");
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await upsertAnnouncementAction({
        id: editing?.id,
        message,
        link_url: linkUrl || null,
        priority: Number(priority) || 0,
        is_active: isActive,
        starts_at: startsAt ? new Date(startsAt).toISOString() : null,
        ends_at: endsAt ? new Date(endsAt).toISOString() : null,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(editing ? "Announcement updated" : "Announcement created");
      setModalOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (row: AdminAnnouncementRow) => {
    const next = !row.is_active;
    const res = await toggleAnnouncementAction(row.id, next);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, is_active: next } : r)));
    toast.success(next ? "Announcement activated" : "Announcement paused");
    router.refresh();
  };

  const remove = async (row: AdminAnnouncementRow) => {
    if (!window.confirm("Delete this announcement?")) return;
    const res = await deleteAnnouncementAction(row.id);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== row.id));
    toast.success("Announcement deleted");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl">Manage Announcements</h1>
          <p className="mt-1 text-sm text-muted">
            Control the rotating announcement banner at the top of the public website.
          </p>
        </div>
        <Button type="button" variant="gold" size="sm" onClick={openCreate}>
          <Plus className="size-4" /> New Announcement
        </Button>
      </div>

      <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="border-b border-line bg-bg text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-5 py-3.5">Message</th>
              <th className="px-5 py-3.5">Link</th>
              <th className="px-5 py-3.5">Priority</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-muted">
                  No announcements yet.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id} className="hover:bg-bg/60">
                  <td className="px-5 py-4 font-semibold text-primary">{r.message}</td>
                  <td className="px-5 py-4 text-xs text-muted">{r.link_url || "—"}</td>
                  <td className="px-5 py-4 text-muted">{r.priority}</td>
                  <td className="px-5 py-4">
                    <button type="button" onClick={() => toggle(r)}>
                      <Badge tone={r.is_active ? "gold" : "navy"}>{r.is_active ? "Active" : "Paused"}</Badge>
                    </button>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(r)}
                        className="rounded-lg p-2 text-muted hover:bg-primary/5 hover:text-primary"
                        aria-label="Edit announcement"
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(r)}
                        className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600"
                        aria-label="Delete announcement"
                      >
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

      <AdminModal
        open={modalOpen}
        title={editing ? "Edit Announcement" : "New Announcement"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">Message *</label>
            <Textarea value={message} onChange={(e) => setMessage(e.target.value)} required className="min-h-24" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Link URL (optional)</label>
              <Input value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="/admissions" className="min-h-11" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Priority (higher shows first)</label>
              <Input type="number" value={priority} onChange={(e) => setPriority(e.target.value)} className="min-h-11" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Starts At (optional)</label>
              <Input type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} className="min-h-11" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Ends At (optional)</label>
              <Input type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className="min-h-11" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-primary">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="size-4" />
            Active immediately
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="gold" size="sm" disabled={saving}>
              {saving ? "Saving…" : editing ? "Save Changes" : "Create Announcement"}
            </Button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
