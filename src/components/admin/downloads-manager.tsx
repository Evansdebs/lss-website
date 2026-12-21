"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form-controls";
import { Badge } from "@/components/ui/primitives";
import { AdminModal } from "@/components/admin/admin-modal";
import { FileUploadField } from "@/components/admin/file-upload-field";
import {
  deleteDownloadAction,
  toggleDownloadAction,
  upsertDownloadAction,
} from "@/server/actions/admin";

export type AdminDownloadRow = {
  id: string;
  title: string;
  category: string;
  file_path: string;
  is_public: boolean;
  created_at: string;
};

export function DownloadsManager({ initialRows }: { initialRows: AdminDownloadRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminDownloadRow | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Admissions");
  const [filePath, setFilePath] = useState("");
  const [isPublic, setIsPublic] = useState(true);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setCategory("Admissions");
    setFilePath("");
    setIsPublic(true);
    setModalOpen(true);
  };

  const openEdit = (row: AdminDownloadRow) => {
    setEditing(row);
    setTitle(row.title);
    setCategory(row.category);
    setFilePath(row.file_path);
    setIsPublic(row.is_public);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await upsertDownloadAction({
        id: editing?.id,
        title,
        category,
        file_path: filePath,
        is_public: isPublic,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(editing ? "Document updated" : "Document uploaded");
      setModalOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (row: AdminDownloadRow) => {
    const next = !row.is_public;
    const res = await toggleDownloadAction(row.id, next);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, is_public: next } : r)));
    toast.success(next ? "Document made public" : "Document hidden");
    router.refresh();
  };

  const remove = async (row: AdminDownloadRow) => {
    if (!window.confirm(`Delete "${row.title}"?`)) return;
    const res = await deleteDownloadAction(row.id);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== row.id));
    toast.success("Document deleted");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl">Manage Downloads</h1>
          <p className="mt-1 text-sm text-muted">Upload prospectuses, academic calendars, fee schedules, and handbooks.</p>
        </div>
        <Button type="button" variant="gold" size="sm" onClick={openCreate}>
          <Plus className="size-4" /> Upload Document
        </Button>
      </div>

      <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="border-b border-line bg-bg text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-5 py-3.5">Title</th>
              <th className="px-5 py-3.5">Category</th>
              <th className="px-5 py-3.5">Uploaded</th>
              <th className="px-5 py-3.5">Visibility</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-muted">No downloadable documents yet.</td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id} className="hover:bg-bg/60">
                  <td className="px-5 py-4">
                    <a
                      href={r.file_path}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-primary hover:text-accent-600"
                    >
                      {r.title}
                      <ExternalLink className="size-3.5" />
                    </a>
                  </td>
                  <td className="px-5 py-4 text-muted">{r.category}</td>
                  <td className="px-5 py-4 text-xs text-muted">{format(new Date(r.created_at), "d MMM yyyy")}</td>
                  <td className="px-5 py-4">
                    <button type="button" onClick={() => toggle(r)}>
                      <Badge tone={r.is_public ? "gold" : "navy"}>{r.is_public ? "Public" : "Hidden"}</Badge>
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

      <AdminModal open={modalOpen} title={editing ? "Edit Document" : "Upload Document"} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">Document Title *</label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g. Academic Calendar 2026/2027" className="min-h-11" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">Category</label>
            <Select value={category} onChange={(e) => setCategory(e.target.value)} className="min-h-11">
              <option value="Admissions">Admissions</option>
              <option value="Academics">Academics</option>
              <option value="Fees">Fees</option>
              <option value="Policies">Policies</option>
              <option value="General">General</option>
            </Select>
          </div>
          <FileUploadField
            label="PDF / Document File *"
            value={filePath}
            onChange={setFilePath}
            folder="downloads"
            accept=".pdf,.doc,.docx,application/pdf"
            previewType="file"
          />
          <label className="flex items-center gap-2 text-sm font-medium text-primary">
            <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} className="size-4" />
            Visible to public visitors
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="gold" size="sm" disabled={saving}>
              {saving ? "Saving…" : editing ? "Save Changes" : "Save Document"}
            </Button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
