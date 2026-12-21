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
  deleteProgrammeAction,
  toggleProgrammeAction,
  upsertProgrammeAction,
} from "@/server/actions/admin";

export type AdminProgrammeRow = {
  id: string;
  slug: string;
  level_name: string;
  age_range: string | null;
  overview: string;
  subjects: string[];
  objectives: string[];
  sort_order: number;
  is_published: boolean;
};

export function ProgrammesManager({ initialRows }: { initialRows: AdminProgrammeRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminProgrammeRow | null>(null);
  const [saving, setSaving] = useState(false);

  const [levelName, setLevelName] = useState("");
  const [slug, setSlug] = useState("");
  const [ageRange, setAgeRange] = useState("");
  const [overview, setOverview] = useState("");
  const [subjectsText, setSubjectsText] = useState("");
  const [objectivesText, setObjectivesText] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isPublished, setIsPublished] = useState(true);

  const openCreate = () => {
    setEditing(null);
    setLevelName("");
    setSlug("");
    setAgeRange("");
    setOverview("");
    setSubjectsText("");
    setObjectivesText("");
    setSortOrder("0");
    setIsPublished(true);
    setModalOpen(true);
  };

  const openEdit = (row: AdminProgrammeRow) => {
    setEditing(row);
    setLevelName(row.level_name);
    setSlug(row.slug);
    setAgeRange(row.age_range ?? "");
    setOverview(row.overview);
    setSubjectsText((row.subjects ?? []).join("\n"));
    setObjectivesText((row.objectives ?? []).join("\n"));
    setSortOrder(String(row.sort_order ?? 0));
    setIsPublished(row.is_published);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await upsertProgrammeAction({
        id: editing?.id,
        level_name: levelName,
        slug,
        age_range: ageRange || null,
        overview,
        subjects: subjectsText.split("\n").map((s) => s.trim()).filter(Boolean),
        objectives: objectivesText.split("\n").map((s) => s.trim()).filter(Boolean),
        sort_order: Number(sortOrder) || 0,
        is_published: isPublished,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(editing ? "Programme updated" : "Programme created");
      setModalOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (row: AdminProgrammeRow) => {
    const next = !row.is_published;
    const res = await toggleProgrammeAction(row.id, next);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, is_published: next } : r)));
    toast.success(next ? "Programme published" : "Programme hidden");
    router.refresh();
  };

  const remove = async (row: AdminProgrammeRow) => {
    if (!window.confirm(`Delete programme "${row.level_name}"?`)) return;
    const res = await deleteProgrammeAction(row.id);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== row.id));
    toast.success("Programme deleted");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl">Academic Programmes</h1>
          <p className="mt-1 text-sm text-muted">Manage school levels, age ranges, subjects, and learning objectives.</p>
        </div>
        <Button type="button" variant="gold" size="sm" onClick={openCreate}>
          <Plus className="size-4" /> New Programme
        </Button>
      </div>

      <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]">
        <table className="w-full min-w-[42rem] text-left text-sm">
          <thead className="border-b border-line bg-bg text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-5 py-3.5">Level</th>
              <th className="px-5 py-3.5">Age / Grade Range</th>
              <th className="px-5 py-3.5">Subjects</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-muted">No academic programmes added yet.</td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id} className="hover:bg-bg/60">
                  <td className="px-5 py-4 font-semibold text-primary">{r.level_name}</td>
                  <td className="px-5 py-4 text-muted">{r.age_range || "—"}</td>
                  <td className="px-5 py-4 text-muted">{r.subjects?.length ?? 0} subjects</td>
                  <td className="px-5 py-4">
                    <button type="button" onClick={() => toggle(r)}>
                      <Badge tone={r.is_published ? "gold" : "navy"}>{r.is_published ? "Published" : "Draft"}</Badge>
                    </button>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button type="button" onClick={() => openEdit(r)} className="rounded-lg p-2 text-muted hover:bg-primary/5 hover:text-primary" aria-label={`Edit ${r.level_name}`}>
                        <Pencil className="size-4" />
                      </button>
                      <button type="button" onClick={() => remove(r)} className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${r.level_name}`}>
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

      <AdminModal open={modalOpen} title={editing ? "Edit Programme" : "New Academic Programme"} onClose={() => setModalOpen(false)} maxWidth="max-w-3xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Level Name *</label>
              <Input value={levelName} onChange={(e) => setLevelName(e.target.value)} required placeholder="e.g. Primary School" className="min-h-11" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">URL Slug</label>
              <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="auto-generated" className="min-h-11" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Age / Grade Range</label>
              <Input value={ageRange} onChange={(e) => setAgeRange(e.target.value)} placeholder="e.g. Basic 1–6 (Ages 6–11)" className="min-h-11" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Sort Order</label>
              <Input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="min-h-11" />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">Overview *</label>
            <Textarea value={overview} onChange={(e) => setOverview(e.target.value)} required className="min-h-24" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Subjects (one per line)</label>
              <Textarea value={subjectsText} onChange={(e) => setSubjectsText(e.target.value)} placeholder={"Mathematics\nEnglish Language\nIntegrated Science"} className="min-h-32" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Objectives (one per line)</label>
              <Textarea value={objectivesText} onChange={(e) => setObjectivesText(e.target.value)} placeholder={"Build strong literacy\nEncourage critical thinking"} className="min-h-32" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-primary">
            <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} className="size-4" />
            Published on website
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="gold" size="sm" disabled={saving}>
              {saving ? "Saving…" : editing ? "Save Changes" : "Create Programme"}
            </Button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
