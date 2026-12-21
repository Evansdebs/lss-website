"use client";
import { useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form-controls";
import { Badge, SampleBadge } from "@/components/ui/primitives";
import { toast } from "sonner";

export type ModuleRow = { id: string; title: string; meta: string; status: string };

export function ModuleCrud({
  heading, description, itemLabel, initialRows,
}: { heading: string; description: string; itemLabel: string; initialRows: ModuleRow[] }) {
  const [rows, setRows] = useState<ModuleRow[]>(initialRows);
  const [query, setQuery] = useState("");
  const [newTitle, setNewTitle] = useState("");

  const filtered = rows.filter((r) => r.title.toLowerCase().includes(query.toLowerCase()) || r.meta.toLowerCase().includes(query.toLowerCase()));

  const addItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setRows((prev) => [{ id: String(Date.now()), title: newTitle.trim(), meta: "Just added", status: "Published" }, ...prev]);
    setNewTitle("");
    toast.success(`${itemLabel} created`);
  };

  const deleteItem = (row: ModuleRow) => {
    if (!window.confirm(`Delete "${row.title}"? This action cannot be undone.`)) return;
    setRows((prev) => prev.filter((r) => r.id !== row.id));
    toast.success(`${itemLabel} deleted`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl">{heading}</h1>
        <p className="mt-1 text-sm text-muted">{description} <SampleBadge className="ml-1" /></p>
      </div>

      <form onSubmit={addItem} className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-white p-4 sm:flex-row">
        <Input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder={`Add new ${itemLabel.toLowerCase()}…`} className="min-h-11 flex-1" />
        <Button type="submit" variant="gold" size="sm"><Plus className="size-4" /> Add {itemLabel}</Button>
      </form>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${heading.toLowerCase()}…`} className="min-h-11 pl-10" />
      </div>

      <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead className="border-b border-line bg-bg text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-5 py-3.5">Title</th>
              <th className="px-5 py-3.5">Details</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((r) => (
              <tr key={r.id} className="hover:bg-bg/60">
                <td className="px-5 py-4 font-semibold text-primary">{r.title}</td>
                <td className="px-5 py-4 text-muted">{r.meta}</td>
                <td className="px-5 py-4"><Badge tone="navy">{r.status}</Badge></td>
                <td className="px-5 py-4 text-right">
                  <button type="button" onClick={() => deleteItem(r)} className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${r.title}`}>
                    <Trash2 className="size-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
