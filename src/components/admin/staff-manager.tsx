"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/form-controls";
import { Badge } from "@/components/ui/primitives";
import { AdminModal } from "@/components/admin/admin-modal";
import { FileUploadField } from "@/components/admin/file-upload-field";
import { deleteStaffAction, toggleStaffAction, upsertStaffAction } from "@/server/actions/admin";

export type AdminStaffRow = {
  id: string;
  full_name: string;
  position: string;
  department: string | null;
  bio: string | null;
  photo_url: string | null;
  sort_order: number;
  is_published: boolean;
};

export function StaffManager({ initialRows }: { initialRows: AdminStaffRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminStaffRow | null>(null);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState("");
  const [position, setPosition] = useState("");
  const [department, setDepartment] = useState("");
  const [bio, setBio] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isPublished, setIsPublished] = useState(true);

  const openCreate = () => {
    setEditing(null);
    setFullName("");
    setPosition("");
    setDepartment("");
    setBio("");
    setPhotoUrl("");
    setSortOrder("0");
    setIsPublished(true);
    setModalOpen(true);
  };

  const openEdit = (row: AdminStaffRow) => {
    setEditing(row);
    setFullName(row.full_name);
    setPosition(row.position);
    setDepartment(row.department ?? "");
    setBio(row.bio ?? "");
    setPhotoUrl(row.photo_url ?? "");
    setSortOrder(String(row.sort_order ?? 0));
    setIsPublished(row.is_published);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await upsertStaffAction({
        id: editing?.id,
        full_name: fullName,
        position,
        department: department || null,
        bio: bio || null,
        photo_url: photoUrl || null,
        sort_order: Number(sortOrder) || 0,
        is_published: isPublished,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(editing ? "Staff profile updated" : "Staff profile added");
      setModalOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (row: AdminStaffRow) => {
    const next = !row.is_published;
    const res = await toggleStaffAction(row.id, next);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, is_published: next } : r)));
    toast.success(next ? "Staff profile published" : "Staff profile hidden");
    router.refresh();
  };

  const remove = async (row: AdminStaffRow) => {
    if (!window.confirm(`Delete staff profile "${row.full_name}"?`)) return;
    const res = await deleteStaffAction(row.id);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== row.id));
    toast.success("Staff profile deleted");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl">Manage Staff Profiles</h1>
          <p className="mt-1 text-sm text-muted">Publish leadership and teaching staff profiles (with consent).</p>
        </div>
        <Button type="button" variant="gold" size="sm" onClick={openCreate}>
          <Plus className="size-4" /> Add Staff Member
        </Button>
      </div>

      <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]">
        <table className="w-full min-w-[42rem] text-left text-sm">
          <thead className="border-b border-line bg-bg text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-5 py-3.5">Name</th>
              <th className="px-5 py-3.5">Position</th>
              <th className="px-5 py-3.5">Department</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-muted">No staff profiles yet.</td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id} className="hover:bg-bg/60">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {r.photo_url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={r.photo_url} alt={r.full_name} className="size-9 rounded-full object-cover border border-line" />
                      )}
                      <span className="font-semibold text-primary">{r.full_name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-muted">{r.position}</td>
                  <td className="px-5 py-4 text-muted">{r.department || "—"}</td>
                  <td className="px-5 py-4">
                    <button type="button" onClick={() => toggle(r)}>
                      <Badge tone={r.is_published ? "gold" : "navy"}>{r.is_published ? "Published" : "Draft"}</Badge>
                    </button>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button type="button" onClick={() => openEdit(r)} className="rounded-lg p-2 text-muted hover:bg-primary/5 hover:text-primary" aria-label={`Edit ${r.full_name}`}>
                        <Pencil className="size-4" />
                      </button>
                      <button type="button" onClick={() => remove(r)} className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${r.full_name}`}>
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

      <AdminModal open={modalOpen} title={editing ? "Edit Staff Profile" : "Add Staff Profile"} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Full Name *</label>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required className="min-h-11" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Position / Title *</label>
              <Input value={position} onChange={(e) => setPosition(e.target.value)} required className="min-h-11" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Department</label>
              <Input value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="e.g. Leadership, Sciences" className="min-h-11" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Sort Order</label>
              <Input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="min-h-11" />
            </div>
          </div>
          <FileUploadField label="Portrait Photo" value={photoUrl} onChange={setPhotoUrl} folder="staff" accept="image/*" />
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">Short Bio</label>
            <Textarea value={bio} onChange={(e) => setBio(e.target.value)} className="min-h-24" />
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-primary">
            <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} className="size-4" />
            Published on About Us page
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="gold" size="sm" disabled={saving}>
              {saving ? "Saving…" : editing ? "Save Changes" : "Add Staff Member"}
            </Button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
