"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/form-controls";
import { Badge } from "@/components/ui/primitives";
import { AdminModal } from "@/components/admin/admin-modal";
import { FileUploadField } from "@/components/admin/file-upload-field";
import {
  createNewsCategoryAction,
  deleteNewsAction,
  toggleNewsStatusAction,
  upsertNewsAction,
} from "@/server/actions/admin";

export type AdminNewsRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover_image: string | null;
  category_id: number | null;
  category_name: string | null;
  is_featured: boolean;
  status: "draft" | "published";
  published_at: string | null;
  created_at: string;
};

export type AdminNewsCategory = { id: number; name: string; slug: string };

export function NewsManager({
  initialRows,
  initialCategories,
}: {
  initialRows: AdminNewsRow[];
  initialCategories: AdminNewsCategory[];
}) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [categories, setCategories] = useState(initialCategories);
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminNewsRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [body, setBody] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [status, setStatus] = useState<"draft" | "published">("published");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (r) =>
        !q ||
        r.title.toLowerCase().includes(q) ||
        (r.category_name ?? "").toLowerCase().includes(q),
    );
  }, [rows, query]);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setSlug("");
    setExcerpt("");
    setBody("");
    setCoverImage("");
    setCategoryId(categories[0] ? String(categories[0].id) : "");
    setIsFeatured(false);
    setStatus("published");
    setModalOpen(true);
  };

  const openEdit = (row: AdminNewsRow) => {
    setEditing(row);
    setTitle(row.title);
    setSlug(row.slug);
    setExcerpt(row.excerpt);
    setBody(row.body);
    setCoverImage(row.cover_image ?? "");
    setCategoryId(row.category_id ? String(row.category_id) : "");
    setIsFeatured(row.is_featured);
    setStatus(row.status);
    setModalOpen(true);
  };

  const addCategory = async () => {
    if (!newCategoryName.trim()) return;
    const res = await createNewsCategoryAction(newCategoryName);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setCategories((prev) => [...prev, res.data].sort((a, b) => a.name.localeCompare(b.name)));
    setCategoryId(String(res.data.id));
    setNewCategoryName("");
    toast.success(`Category "${res.data.name}" added`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await upsertNewsAction({
        id: editing?.id,
        title,
        slug,
        excerpt,
        body,
        cover_image: coverImage || null,
        category_id: categoryId ? Number(categoryId) : null,
        is_featured: isFeatured,
        status,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(editing ? "Article updated" : "Article created");
      setModalOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (row: AdminNewsRow) => {
    const next = row.status === "published" ? "draft" : "published";
    const res = await toggleNewsStatusAction(row.id, next);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: next } : r)));
    toast.success(`Article set to ${next}`);
    router.refresh();
  };

  const remove = async (row: AdminNewsRow) => {
    if (!window.confirm(`Delete "${row.title}"? This cannot be undone.`)) return;
    const res = await deleteNewsAction(row.id);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== row.id));
    toast.success("Article deleted");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl">Manage News</h1>
          <p className="mt-1 text-sm text-muted">Create, edit, categorize, and publish school news articles.</p>
        </div>
        <Button type="button" variant="gold" size="sm" onClick={openCreate}>
          <Plus className="size-4" /> New Article
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search articles…"
          className="min-h-11 pl-10"
        />
      </div>

      <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead className="border-b border-line bg-bg text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-5 py-3.5">Title</th>
              <th className="px-5 py-3.5">Category</th>
              <th className="px-5 py-3.5">Date</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-muted">
                  No news articles yet. Click &ldquo;New Article&rdquo; to publish your first story.
                </td>
              </tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.id} className="hover:bg-bg/60">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 font-semibold text-primary">
                      {r.is_featured && <Star className="size-3.5 shrink-0 fill-accent text-accent" />}
                      <span>{r.title}</span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-xs text-muted">{r.excerpt}</p>
                  </td>
                  <td className="px-5 py-4 text-muted">{r.category_name ?? "General"}</td>
                  <td className="px-5 py-4 text-xs text-muted">
                    {format(new Date(r.published_at ?? r.created_at), "d MMM yyyy")}
                  </td>
                  <td className="px-5 py-4">
                    <button type="button" onClick={() => toggleStatus(r)} title="Click to toggle draft/published">
                      <Badge tone={r.status === "published" ? "gold" : "navy"}>{r.status}</Badge>
                    </button>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(r)}
                        className="rounded-lg p-2 text-muted hover:bg-primary/5 hover:text-primary"
                        aria-label={`Edit ${r.title}`}
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(r)}
                        className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600"
                        aria-label={`Delete ${r.title}`}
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
        title={editing ? "Edit News Article" : "New News Article"}
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Title *</label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} required className="min-h-11" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">URL Slug</label>
              <Input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="auto-generated-from-title"
                className="min-h-11"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Category</label>
              <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="min-h-11">
                <option value="">Uncategorised</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
              <div className="mt-2 flex gap-2">
                <Input
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Add new category…"
                  className="min-h-9 text-xs"
                />
                <Button type="button" variant="outline" size="sm" onClick={addCategory}>
                  Add
                </Button>
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-primary">Status</label>
                <Select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "draft" | "published")}
                  className="min-h-11"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </Select>
              </div>
              <label className="flex items-center gap-2 text-sm font-medium text-primary">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="size-4 rounded border-line"
                />
                Feature this article on the homepage
              </label>
            </div>
          </div>

          <FileUploadField
            label="Cover Image"
            value={coverImage}
            onChange={setCoverImage}
            folder="news"
            accept="image/*"
          />

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">Short Excerpt *</label>
            <Textarea value={excerpt} onChange={(e) => setExcerpt(e.target.value)} required className="min-h-20" />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">Article Body *</label>
            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
              placeholder="Separate paragraphs with a blank line…"
              className="min-h-44"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gold" size="sm" disabled={saving}>
              {saving ? "Saving…" : editing ? "Save Changes" : "Publish Article"}
            </Button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
