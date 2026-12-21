"use client";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft, ChevronRight, Copy, Download, Eye, EyeOff, Pencil, Plus, Search, Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/form-controls";
import { AdminModal } from "@/components/admin/admin-modal";
import { FileUploadField } from "@/components/admin/file-upload-field";
import { cn } from "@/lib/utils";

export type Row = { id: string } & Record<string, unknown>;
export type FormValues = Record<string, string | boolean>;
export type Result = { ok: true } | { ok: false; error: string };

export type FieldDef = {
  name: string;
  label: string;
  type: "text" | "textarea" | "select" | "checkbox" | "number" | "datetime" | "date" | "file" | "list";
  options?: { value: string; label: string }[];
  required?: boolean;
  placeholder?: string;
  hint?: string;
  folder?: string;
  accept?: string;
  previewType?: "image" | "file" | "video";
  full?: boolean;
  rows?: number;
};

export type ColumnDef = {
  label: string;
  render: (row: Row) => React.ReactNode;
  className?: string;
  sortValue?: (row: Row) => string | number;
};

export type ResourceManagerProps = {
  heading: string;
  description: string;
  itemLabel: string;
  rows: Row[];
  fields: FieldDef[];
  columns: ColumnDef[];
  emptyForm: FormValues;
  toForm: (row: Row) => FormValues;
  onSave: (values: FormValues, id?: string) => Promise<Result>;
  onDelete?: (id: string) => Promise<Result>;
  toggle?: {
    isOn: (row: Row) => boolean;
    onLabel: string;
    offLabel: string;
    action: (id: string, next: boolean) => Promise<Result>;
  };
  searchText: (row: Row) => string;
  filters?: { label: string; options: { value: string; label: string }[]; match: (row: Row, value: string) => boolean };
  csv?: { filename: string; columns: { header: string; value: (row: Row) => unknown }[] };
  toolbarExtra?: React.ReactNode;
  readOnlyNotice?: string;
};

const PAGE_SIZE = 15;

export function StatusPill({ on, onText, offText }: { on: boolean; onText: string; offText: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        on ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600",
      )}
    >
      {on ? onText : offText}
    </span>
  );
}

export function downloadCsv(filename: string, headers: string[], data: unknown[][]) {
  const escape = (v: unknown) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  const csv = [headers.map(escape).join(","), ...data.map((r) => r.map(escape).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function ResourceManager(props: ResourceManagerProps) {
  const {
    heading, description, itemLabel, rows, fields, columns, emptyForm, toForm,
    onSave, onDelete, toggle, searchText, filters, csv, toolbarExtra,
  } = props;
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<{ id?: string; values: FormValues } | null>(null);
  const [saving, setSaving] = useState(false);
  const [sortIdx, setSortIdx] = useState<number | null>(null);
  const [sortAsc, setSortAsc] = useState(true);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = rows.filter((r) => {
      const fOk = !filters || filter === "all" || filters.match(r, filter);
      const qOk = !q || searchText(r).toLowerCase().includes(q);
      return fOk && qOk;
    });
    if (sortIdx !== null && columns[sortIdx]?.sortValue) {
      const sv = columns[sortIdx].sortValue!;
      list = [...list].sort((a, b) => {
        const av = sv(a);
        const bv = sv(b);
        const cmp = av < bv ? -1 : av > bv ? 1 : 0;
        return sortAsc ? cmp : -cmp;
      });
    }
    return list;
  }, [rows, query, filter, filters, searchText, sortIdx, sortAsc, columns]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const pageRows = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);
  const allOnPageSelected = pageRows.length > 0 && pageRows.every((r) => selected.has(r.id));

  const refresh = () => startTransition(() => router.refresh());

  const run = async (fn: () => Promise<Result>, success: string) => {
    const res = await fn();
    if (!res.ok) {
      toast.error(res.error);
      return false;
    }
    toast.success(success);
    refresh();
    return true;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    for (const f of fields) {
      if (f.required && f.type !== "checkbox" && !String(editing.values[f.name] ?? "").trim()) {
        toast.error(`${f.label} is required.`);
        return;
      }
    }
    setSaving(true);
    try {
      const ok = await run(() => onSave(editing.values, editing.id), `${itemLabel} ${editing.id ? "updated" : "created"}`);
      if (ok) setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (row: Row) => {
    if (!onDelete) return;
    if (!window.confirm(`Delete this ${itemLabel.toLowerCase()}? This cannot be undone.`)) return;
    await run(() => onDelete(row.id), `${itemLabel} deleted`);
    setSelected((s) => {
      const n = new Set(s);
      n.delete(row.id);
      return n;
    });
  };

  const bulkDelete = async () => {
    if (!onDelete || selected.size === 0) return;
    if (!window.confirm(`Delete ${selected.size} selected item(s)? This cannot be undone.`)) return;
    let failed = 0;
    for (const id of selected) {
      const res = await onDelete(id);
      if (!res.ok) failed++;
    }
    setSelected(new Set());
    if (failed) toast.error(`${failed} item(s) could not be deleted`);
    else toast.success("Selected items deleted");
    refresh();
  };

  const bulkToggle = async (next: boolean) => {
    if (!toggle || selected.size === 0) return;
    let failed = 0;
    for (const id of selected) {
      const res = await toggle.action(id, next);
      if (!res.ok) failed++;
    }
    setSelected(new Set());
    if (failed) toast.error(`${failed} item(s) could not be updated`);
    else toast.success(`Selected items ${next ? toggle.onLabel.toLowerCase() : toggle.offLabel.toLowerCase()}`);
    refresh();
  };

  const exportCsv = () => {
    if (!csv) return;
    downloadCsv(csv.filename, csv.columns.map((c) => c.header), filtered.map((r) => csv.columns.map((c) => c.value(r))));
  };

  const setValue = (name: string, v: string | boolean) =>
    setEditing((prev) => (prev ? { ...prev, values: { ...prev.values, [name]: v } } : prev));

  const onCount = toggle ? rows.filter(toggle.isOn).length : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl">{heading}</h1>
          <p className="mt-1 text-sm text-muted">{description}</p>
          <p className="mt-2 text-xs font-semibold text-muted">
            {rows.length} total
            {toggle && ` • ${onCount} ${toggle.onLabel.toLowerCase()} • ${rows.length - onCount} ${toggle.offLabel.toLowerCase()}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {toolbarExtra}
          {csv && (
            <Button type="button" variant="outline" size="sm" onClick={exportCsv} disabled={filtered.length === 0}>
              <Download className="size-4" /> Export CSV
            </Button>
          )}
          <Button type="button" variant="gold" size="sm" onClick={() => setEditing({ values: { ...emptyForm } })}>
            <Plus className="size-4" /> New {itemLabel}
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
            placeholder={`Search ${heading.toLowerCase()}…`}
            className="min-h-11 pl-10"
          />
        </div>
        {filters && (
          <Select
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(0);
            }}
            className="min-h-11 sm:w-52"
            aria-label={filters.label}
          >
            <option value="all">All ({filters.label})</option>
            {filters.options.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </Select>
        )}
      </div>

      {selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-accent/40 bg-accent-100/50 px-4 py-2.5 text-sm">
          <span className="font-semibold text-primary">{selected.size} selected</span>
          {toggle && (
            <>
              <Button type="button" size="sm" variant="outline" onClick={() => bulkToggle(true)}>
                <Eye className="size-4" /> {toggle.onLabel}
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => bulkToggle(false)}>
                <EyeOff className="size-4" /> {toggle.offLabel}
              </Button>
            </>
          )}
          {onDelete && (
            <Button type="button" size="sm" variant="outline" onClick={bulkDelete}>
              <Trash2 className="size-4" /> Delete
            </Button>
          )}
          <button type="button" className="ml-auto text-xs font-semibold text-muted hover:text-primary" onClick={() => setSelected(new Set())}>
            Clear selection
          </button>
        </div>
      )}

      <div className={cn("overflow-x-auto rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]", pending && "opacity-70")}>
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead className="border-b border-line bg-bg text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="w-10 px-4 py-3.5">
                <input
                  type="checkbox"
                  aria-label="Select all on page"
                  checked={allOnPageSelected}
                  onChange={(e) =>
                    setSelected((s) => {
                      const n = new Set(s);
                      pageRows.forEach((r) => (e.target.checked ? n.add(r.id) : n.delete(r.id)));
                      return n;
                    })
                  }
                />
              </th>
              {columns.map((c, i) => (
                <th key={c.label} className={cn("px-4 py-3.5", c.className)}>
                  {c.sortValue ? (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 uppercase hover:text-primary"
                      onClick={() => {
                        if (sortIdx === i) setSortAsc((a) => !a);
                        else {
                          setSortIdx(i);
                          setSortAsc(true);
                        }
                      }}
                    >
                      {c.label} {sortIdx === i ? (sortAsc ? "↑" : "↓") : ""}
                    </button>
                  ) : (
                    c.label
                  )}
                </th>
              ))}
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 2} className="px-5 py-12 text-center text-muted">
                  {rows.length === 0 ? `No ${heading.toLowerCase().replace(/^manage /, "")} yet. Click "New ${itemLabel}" to add the first one.` : "No results match your search."}
                </td>
              </tr>
            ) : (
              pageRows.map((r) => (
                <tr key={r.id} className="hover:bg-bg/60">
                  <td className="px-4 py-3.5">
                    <input
                      type="checkbox"
                      aria-label="Select row"
                      checked={selected.has(r.id)}
                      onChange={(e) =>
                        setSelected((s) => {
                          const n = new Set(s);
                          if (e.target.checked) n.add(r.id);
                          else n.delete(r.id);
                          return n;
                        })
                      }
                    />
                  </td>
                  {columns.map((c) => (
                    <td key={c.label} className={cn("px-4 py-3.5", c.className)}>{c.render(r)}</td>
                  ))}
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      {toggle && (
                        <button
                          type="button"
                          onClick={() => run(() => toggle.action(r.id, !toggle.isOn(r)), "Status updated")}
                          className="rounded-lg p-2 text-muted hover:bg-primary/5 hover:text-primary"
                          title={toggle.isOn(r) ? toggle.offLabel : toggle.onLabel}
                          aria-label={toggle.isOn(r) ? toggle.offLabel : toggle.onLabel}
                        >
                          {toggle.isOn(r) ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setEditing({ id: r.id, values: toForm(r) })}
                        className="rounded-lg p-2 text-muted hover:bg-primary/5 hover:text-primary"
                        title="Edit"
                        aria-label="Edit"
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const v = toForm(r);
                          const titleKey = fields[0]?.name;
                          if (titleKey && typeof v[titleKey] === "string") v[titleKey] = `${v[titleKey]} (copy)`;
                          if ("slug" in v) v.slug = "";
                          setEditing({ values: v });
                        }}
                        className="rounded-lg p-2 text-muted hover:bg-primary/5 hover:text-primary"
                        title="Duplicate"
                        aria-label="Duplicate"
                      >
                        <Copy className="size-4" />
                      </button>
                      {onDelete && (
                        <button
                          type="button"
                          onClick={() => remove(r)}
                          className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600"
                          title="Delete"
                          aria-label="Delete"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pageCount > 1 && (
        <div className="flex items-center justify-between text-sm text-muted">
          <span>
            Showing {safePage * PAGE_SIZE + 1}–{Math.min(filtered.length, (safePage + 1) * PAGE_SIZE)} of {filtered.length}
          </span>
          <div className="flex gap-2">
            <Button type="button" size="sm" variant="outline" disabled={safePage === 0} onClick={() => setPage(safePage - 1)}>
              <ChevronLeft className="size-4" /> Prev
            </Button>
            <Button type="button" size="sm" variant="outline" disabled={safePage >= pageCount - 1} onClick={() => setPage(safePage + 1)}>
              Next <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}

      <AdminModal
        open={Boolean(editing)}
        title={editing?.id ? `Edit ${itemLabel}` : `New ${itemLabel}`}
        onClose={() => setEditing(null)}
        maxWidth="max-w-3xl"
      >
        {editing && (
          <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map((f) => (
                <div key={f.name} className={cn(f.full || f.type === "textarea" || f.type === "file" || f.type === "list" ? "sm:col-span-2" : "")}>
                  <FieldInput field={f} value={editing.values[f.name]} onChange={(v) => setValue(f.name, v)} />
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 border-t border-line pt-4">
              <Button type="button" variant="outline" size="sm" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" variant="gold" size="sm" disabled={saving}>
                {saving ? "Saving…" : editing.id ? "Save Changes" : `Create ${itemLabel}`}
              </Button>
            </div>
          </form>
        )}
      </AdminModal>
    </div>
  );
}

function FieldInput({ field, value, onChange }: { field: FieldDef; value: string | boolean | undefined; onChange: (v: string | boolean) => void }) {
  const id = `f-${field.name}`;
  const str = typeof value === "string" ? value : "";
  const label = (
    <label htmlFor={id} className="block text-sm font-semibold text-primary">
      {field.label} {field.required && <span className="text-red-600">*</span>}
    </label>
  );
  const hint = field.hint ? <p className="text-xs text-muted">{field.hint}</p> : null;

  switch (field.type) {
    case "checkbox":
      return (
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-line bg-bg/50 px-4 text-sm font-semibold text-primary">
          <input id={id} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="size-4" />
          {field.label}
        </label>
      );
    case "file":
      return (
        <div className="space-y-1">
          <FileUploadField
            label={field.label}
            value={str}
            onChange={onChange}
            folder={field.folder ?? "uploads"}
            accept={field.accept}
            previewType={field.previewType}
          />
          {hint}
        </div>
      );
    case "textarea":
    case "list":
      return (
        <div className="space-y-2">
          {label}
          <Textarea id={id} value={str} rows={field.rows ?? 5} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} className="text-sm" />
          {field.type === "list" ? <p className="text-xs text-muted">{field.hint ?? "One item per line."}</p> : hint}
        </div>
      );
    case "select":
      return (
        <div className="space-y-2">
          {label}
          <Select id={id} value={str} onChange={(e) => onChange(e.target.value)} className="min-h-11 text-sm">
            {field.options?.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </Select>
          {hint}
        </div>
      );
    default:
      return (
        <div className="space-y-2">
          {label}
          <Input
            id={id}
            type={field.type === "datetime" ? "datetime-local" : field.type === "date" ? "date" : field.type === "number" ? "number" : "text"}
            value={str}
            placeholder={field.placeholder}
            onChange={(e) => onChange(e.target.value)}
            className="min-h-11 text-sm"
          />
          {hint}
        </div>
      );
  }
}
