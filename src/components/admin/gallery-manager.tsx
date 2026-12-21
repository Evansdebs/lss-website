"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/form-controls";
import { Badge } from "@/components/ui/primitives";
import { AdminModal } from "@/components/admin/admin-modal";
import { FileUploadField } from "@/components/admin/file-upload-field";
import {
  deleteGalleryItemAction,
  toggleGalleryItemAction,
  upsertGalleryItemAction,
} from "@/server/actions/admin";

export type AdminGalleryRow = {
  id: string;
  media_type: "image" | "video";
  title: string;
  caption: string | null;
  alt_text: string;
  category: string;
  storage_path: string;
  sort_order: number;
  is_published: boolean;
};

export function GalleryManager({ initialRows }: { initialRows: AdminGalleryRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminGalleryRow | null>(null);
  const [saving, setSaving] = useState(false);

  const [mediaType, setMediaType] = useState<"image" | "video">("image");
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [altText, setAltText] = useState("");
  const [category, setCategory] = useState("Campus");
  const [storagePath, setStoragePath] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isPublished, setIsPublished] = useState(true);

  const openCreate = () => {
    setEditing(null);
    setMediaType("image");
    setTitle("");
    setCaption("");
    setAltText("");
    setCategory("Campus");
    setStoragePath("");
    setSortOrder("0");
    setIsPublished(true);
    setModalOpen(true);
  };

  const openEdit = (row: AdminGalleryRow) => {
    setEditing(row);
    setMediaType(row.media_type);
    setTitle(row.title);
    setCaption(row.caption ?? "");
    setAltText(row.alt_text);
    setCategory(row.category);
    setStoragePath(row.storage_path);
    setSortOrder(String(row.sort_order ?? 0));
    setIsPublished(row.is_published);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await upsertGalleryItemAction({
        id: editing?.id,
        media_type: mediaType,
        title,
        caption: caption || null,
        alt_text: altText || title,
        category,
        storage_path: storagePath,
        sort_order: Number(sortOrder) || 0,
        is_published: isPublished,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(editing ? "Gallery item updated" : "Gallery item added");
      setModalOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (row: AdminGalleryRow) => {
    const next = !row.is_published;
    const res = await toggleGalleryItemAction(row.id, next);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, is_published: next } : r)));
    toast.success(next ? "Published to gallery" : "Hidden from gallery");
    router.refresh();
  };

  const remove = async (row: AdminGalleryRow) => {
    if (!window.confirm(`Delete "${row.title}"?`)) return;
    const res = await deleteGalleryItemAction(row.id);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== row.id));
    toast.success("Gallery item deleted");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl">Manage Gallery</h1>
          <p className="mt-1 text-sm text-muted">Upload and organise campus photos and video highlights.</p>
        </div>
        <Button type="button" variant="gold" size="sm" onClick={openCreate}>
          <Plus className="size-4" /> Add Media
        </Button>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-[var(--radius-card)] border border-line bg-white p-12 text-center text-sm text-muted">
          No gallery items yet. Click &ldquo;Add Media&rdquo; to upload photos or videos.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((r) => (
            <div key={r.id} className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]">
              <div className="relative aspect-[16/10] bg-bg">
                {r.media_type === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.storage_path} alt={r.alt_text} className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full w-full place-items-center bg-primary/10 text-xs font-semibold text-primary">
                    VIDEO: {r.title}
                  </div>
                )}
              </div>
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="navy">{r.category}</Badge>
                  <button type="button" onClick={() => toggle(r)}>
                    <Badge tone={r.is_published ? "gold" : "navy"}>{r.is_published ? "Published" : "Hidden"}</Badge>
                  </button>
                </div>
                <p className="font-semibold text-primary">{r.title}</p>
                {r.caption && <p className="line-clamp-2 text-xs text-muted">{r.caption}</p>}
                <div className="flex justify-end gap-1 pt-2 border-t border-line">
                  <button type="button" onClick={() => openEdit(r)} className="rounded-lg p-2 text-muted hover:bg-primary/5 hover:text-primary" aria-label={`Edit ${r.title}`}>
                    <Pencil className="size-4" />
                  </button>
                  <button type="button" onClick={() => remove(r)} className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${r.title}`}>
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminModal open={modalOpen} title={editing ? "Edit Media Item" : "Add Gallery Media"} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Media Type</label>
              <Select value={mediaType} onChange={(e) => setMediaType(e.target.value as "image" | "video")} className="min-h-11">
                <option value="image">Photo</option>
                <option value="video">Video</option>
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Category</label>
              <Select value={category} onChange={(e) => setCategory(e.target.value)} className="min-h-11">
                <option value="Campus">Campus</option>
                <option value="Academics">Academics</option>
                <option value="Sports">Sports</option>
                <option value="Student Life">Student Life</option>
              </Select>
            </div>
          </div>
          <FileUploadField
            label={mediaType === "image" ? "Photo File / URL *" : "Video File / URL *"}
            value={storagePath}
            onChange={setStoragePath}
            folder="gallery"
            accept={mediaType === "image" ? "image/*" : "video/mp4,video/webm"}
            previewType={mediaType === "image" ? "image" : "video"}
          />
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">Title *</label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} required className="min-h-11" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">Caption</label>
            <Textarea value={caption} onChange={(e) => setCaption(e.target.value)} className="min-h-20" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Alt Text</label>
              <Input value={altText} onChange={(e) => setAltText(e.target.value)} placeholder="Accessible description" className="min-h-11" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Sort Order</label>
              <Input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="min-h-11" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-primary">
            <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} className="size-4" />
            Published on public gallery
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="gold" size="sm" disabled={saving}>
              {saving ? "Saving…" : editing ? "Save Changes" : "Add to Gallery"}
            </Button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
