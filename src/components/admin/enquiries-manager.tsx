"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Download, Eye, Mail, Search, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/form-controls";
import { Badge } from "@/components/ui/primitives";
import { AdminModal } from "@/components/admin/admin-modal";
import {
  deleteEnquiryAction,
  markEnquiryReadAction,
  updateEnquiryNotesAction,
} from "@/server/actions/admin";

export type AdminEnquiryRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  is_read: boolean;
  replied_at: string | null;
  admin_notes: string | null;
  created_at: string;
};

export function EnquiriesManager({ initialRows }: { initialRows: AdminEnquiryRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "unread" | "replied">("all");
  const [selected, setSelected] = useState<AdminEnquiryRow | null>(null);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter === "unread" && r.is_read) return false;
      if (filter === "replied" && !r.replied_at) return false;
      return (
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.subject.toLowerCase().includes(q)
      );
    });
  }, [rows, query, filter]);

  const openEnquiry = async (row: AdminEnquiryRow) => {
    setSelected(row);
    setNotes(row.admin_notes ?? "");
    if (!row.is_read) {
      const res = await markEnquiryReadAction(row.id, true);
      if (res.ok) {
        setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, is_read: true } : r)));
        router.refresh();
      }
    }
  };

  const toggleRead = async (row: AdminEnquiryRow) => {
    const next = !row.is_read;
    const res = await markEnquiryReadAction(row.id, next);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, is_read: next } : r)));
    router.refresh();
  };

  const saveNotes = async (markReplied: boolean) => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await updateEnquiryNotesAction(selected.id, notes, markReplied);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      const repliedAt = markReplied ? new Date().toISOString() : selected.replied_at;
      setRows((prev) =>
        prev.map((r) =>
          r.id === selected.id
            ? { ...r, admin_notes: notes.trim(), is_read: true, replied_at: repliedAt }
            : r,
        ),
      );
      setSelected((prev) =>
        prev ? { ...prev, admin_notes: notes.trim(), is_read: true, replied_at: repliedAt } : null,
      );
      toast.success(markReplied ? "Marked as replied" : "Notes saved");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (row: AdminEnquiryRow) => {
    if (!window.confirm(`Delete enquiry from ${row.name}?`)) return;
    const res = await deleteEnquiryAction(row.id);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== row.id));
    if (selected?.id === row.id) setSelected(null);
    toast.success("Enquiry deleted");
    router.refresh();
  };

  const exportCsv = () => {
    const headers = ["Name", "Email", "Phone", "Subject", "Message", "Read", "Replied At", "Notes", "Received At"];
    const esc = (v: unknown) => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const csv = [
      headers.join(","),
      ...filtered.map((r) =>
        [r.name, r.email, r.phone, r.subject, r.message, r.is_read, r.replied_at, r.admin_notes, r.created_at]
          .map(esc)
          .join(","),
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl">Contact Enquiries</h1>
          <p className="mt-1 text-sm text-muted">Read, track replies, add internal notes, and export parent enquiries.</p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={exportCsv} disabled={filtered.length === 0}>
          <Download className="size-4" /> Export CSV
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by sender, email, or subject…" className="min-h-11 pl-10" />
        </div>
        <Select value={filter} onChange={(e) => setFilter(e.target.value as "all" | "unread" | "replied")} className="min-h-11 sm:w-44">
          <option value="all">All messages</option>
          <option value="unread">Unread only</option>
          <option value="replied">Replied</option>
        </Select>
      </div>

      <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]">
        <table className="w-full min-w-[46rem] text-left text-sm">
          <thead className="border-b border-line bg-bg text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-5 py-3.5">Sender</th>
              <th className="px-5 py-3.5">Subject</th>
              <th className="px-5 py-3.5">Received</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-muted">No contact enquiries found.</td>
              </tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.id} className={r.is_read ? "hover:bg-bg/60" : "bg-accent-100/20 hover:bg-accent-100/35"}>
                  <td className="px-5 py-4">
                    <span className="block font-semibold text-primary">{r.name}</span>
                    <span className="text-xs text-muted">{r.email}</span>
                  </td>
                  <td className="px-5 py-4 font-medium text-primary">{r.subject}</td>
                  <td className="px-5 py-4 text-xs text-muted">{format(new Date(r.created_at), "d MMM yyyy, HH:mm")}</td>
                  <td className="px-5 py-4">
                    <button type="button" onClick={() => toggleRead(r)}>
                      {r.replied_at ? (
                        <Badge tone="gold">Replied</Badge>
                      ) : r.is_read ? (
                        <Badge tone="navy">Read</Badge>
                      ) : (
                        <Badge tone="gold">Unread</Badge>
                      )}
                    </button>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button type="button" onClick={() => openEnquiry(r)} className="rounded-lg p-2 text-muted hover:bg-primary/5 hover:text-primary" aria-label={`View enquiry from ${r.name}`}>
                        <Eye className="size-4" />
                      </button>
                      <button type="button" onClick={() => remove(r)} className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600" aria-label={`Delete enquiry from ${r.name}`}>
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

      <AdminModal open={Boolean(selected)} title={selected?.subject ?? "Enquiry"} onClose={() => setSelected(null)}>
        {selected && (
          <div className="space-y-5 text-sm">
            <div className="rounded-xl border border-line bg-bg/50 p-4 space-y-1">
              <p className="font-semibold text-primary">{selected.name}</p>
              <p className="text-muted">
                Email: <a href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject)}`} className="underline">{selected.email}</a>
              </p>
              {selected.phone && (
                <p className="text-muted">Phone: <a href={`tel:${selected.phone}`} className="underline">{selected.phone}</a></p>
              )}
              <p className="text-xs text-muted">Received: {format(new Date(selected.created_at), "PPpp")}</p>
            </div>

            <div className="rounded-xl border border-line p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Message</p>
              <p className="mt-2 whitespace-pre-wrap text-ink">{selected.message}</p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-muted">Internal Notes</label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Add follow-up notes…" className="min-h-24" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <a
                href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-primary/20 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary hover:text-white"
              >
                <Mail className="size-4" /> Reply via Email
              </a>
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => saveNotes(false)} disabled={saving}>
                  Save Notes
                </Button>
                <Button type="button" variant="gold" size="sm" onClick={() => saveNotes(true)} disabled={saving}>
                  <CheckCircle2 className="size-4" /> Mark Replied
                </Button>
              </div>
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
}
