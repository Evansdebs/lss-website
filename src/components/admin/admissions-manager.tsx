"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Eye, FileText, Search, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/form-controls";
import { AdminModal } from "@/components/admin/admin-modal";
import {
  deleteAdmissionAction,
  getAdmissionDocumentUrlAction,
  updateAdmissionStatusAction,
  type AdmissionStatus,
} from "@/server/actions/admin";
import { cn } from "@/lib/utils";

export type AdmissionDoc = {
  id: string;
  file_name: string;
  storage_path: string;
  mime_type: string;
  size_bytes: number;
};

export type AdmissionHistoryItem = {
  id: string;
  from_status: AdmissionStatus | null;
  to_status: AdmissionStatus;
  note: string | null;
  created_at: string;
  changed_by_name: string;
};

export type AdmissionRecord = {
  id: string;
  reference_no: string;
  student_full_name: string;
  date_of_birth: string;
  gender: string;
  nationality: string;
  previous_school: string | null;
  class_applying_for: string;
  guardian_full_name: string;
  relationship: string;
  phone: string;
  email: string;
  residential_address: string;
  additional_notes: string | null;
  status: AdmissionStatus;
  created_at: string;
  admission_documents: AdmissionDoc[];
  admission_status_history: AdmissionHistoryItem[];
};

const STATUS_STYLE: Record<AdmissionStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  under_review: "bg-blue-100 text-blue-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800",
};

export function AdmissionsManager({
  initialRows,
  canDelete,
}: {
  initialRows: AdmissionRecord[];
  canDelete: boolean;
}) {
  const router = useRouter();
  const [rows, setRows] = useState<AdmissionRecord[]>(initialRows);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selected, setSelected] = useState<AdmissionRecord | null>(null);
  const [reviewStatus, setReviewStatus] = useState<AdmissionStatus>("pending");
  const [reviewNote, setReviewNote] = useState("");
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      const sOk = statusFilter === "all" || r.status === statusFilter;
      const qOk =
        !q ||
        r.student_full_name.toLowerCase().includes(q) ||
        r.reference_no.toLowerCase().includes(q) ||
        r.guardian_full_name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q);
      return sOk && qOk;
    });
  }, [rows, query, statusFilter]);

  const openDetail = (row: AdmissionRecord) => {
    setSelected(row);
    setReviewStatus(row.status);
    setReviewNote("");
  };

  const quickStatusUpdate = async (id: string, next: AdmissionStatus) => {
    const res = await updateAdmissionStatusAction(id, next);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status: next } : r)));
    toast.success(`Status updated to ${next.replace("_", " ")}`);
    router.refresh();
  };

  const saveDetailStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await updateAdmissionStatusAction(selected.id, reviewStatus, reviewNote);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      const newHist: AdmissionHistoryItem = {
        id: String(Date.now()),
        from_status: selected.status,
        to_status: reviewStatus,
        note: reviewNote.trim() || null,
        created_at: new Date().toISOString(),
        changed_by_name: "You",
      };
      setRows((prev) =>
        prev.map((r) =>
          r.id === selected.id
            ? {
                ...r,
                status: reviewStatus,
                admission_status_history: [newHist, ...r.admission_status_history],
              }
            : r,
        ),
      );
      setSelected((prev) =>
        prev
          ? {
              ...prev,
              status: reviewStatus,
              admission_status_history: [newHist, ...prev.admission_status_history],
            }
          : null,
      );
      setReviewNote("");
      toast.success("Application status and review note saved");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const removeRow = async (row: AdmissionRecord) => {
    if (!window.confirm(`Delete application ${row.reference_no} for ${row.student_full_name}? This cannot be undone.`)) {
      return;
    }
    const res = await deleteAdmissionAction(row.id);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== row.id));
    if (selected?.id === row.id) setSelected(null);
    toast.success("Application deleted");
    router.refresh();
  };

  const openDocument = async (doc: AdmissionDoc) => {
    const res = await getAdmissionDocumentUrlAction(doc.storage_path);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    window.open(res.data.url, "_blank", "noopener,noreferrer");
  };

  const exportCsv = () => {
    const headers = [
      "Reference",
      "Student Name",
      "DOB",
      "Gender",
      "Nationality",
      "Class Applying For",
      "Previous School",
      "Guardian Name",
      "Relationship",
      "Phone",
      "Email",
      "Address",
      "Status",
      "Submitted At",
    ];
    const escape = (v: unknown) => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const csv = [
      headers.join(","),
      ...filtered.map((r) =>
        [
          r.reference_no,
          r.student_full_name,
          r.date_of_birth,
          r.gender,
          r.nationality,
          r.class_applying_for,
          r.previous_school,
          r.guardian_full_name,
          r.relationship,
          r.phone,
          r.email,
          r.residential_address,
          r.status,
          r.created_at,
        ]
          .map(escape)
          .join(","),
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `admissions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl">Manage Admissions</h1>
          <p className="mt-1 text-sm text-muted">
            Review applications, inspect uploaded documents, record review notes, and export to CSV.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={exportCsv} disabled={filtered.length === 0}>
          <Download className="size-4" /> Export CSV
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by reference, student, guardian, or email…"
            className="min-h-11 pl-10"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-11 sm:w-48"
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="under_review">Under Review</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </Select>
      </div>

      <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]">
        <table className="w-full min-w-[52rem] text-left text-sm">
          <thead className="border-b border-line bg-bg text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-5 py-3.5">Reference</th>
              <th className="px-5 py-3.5">Student</th>
              <th className="px-5 py-3.5">Class</th>
              <th className="px-5 py-3.5">Guardian</th>
              <th className="px-5 py-3.5">Submitted</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-muted">
                  No admission applications found.
                </td>
              </tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.id} className="hover:bg-bg/60">
                  <td className="px-5 py-4 font-mono text-xs font-semibold text-primary">{r.reference_no}</td>
                  <td className="px-5 py-4 font-semibold text-primary">{r.student_full_name}</td>
                  <td className="px-5 py-4 text-muted">{r.class_applying_for}</td>
                  <td className="px-5 py-4 text-muted">
                    <span className="block">{r.guardian_full_name}</span>
                    <span className="text-xs">{r.phone}</span>
                  </td>
                  <td className="px-5 py-4 text-xs text-muted">
                    {format(new Date(r.created_at), "d MMM yyyy")}
                  </td>
                  <td className="px-5 py-4">
                    <select
                      value={r.status}
                      onChange={(e) => quickStatusUpdate(r.id, e.target.value as AdmissionStatus)}
                      aria-label={`Status for ${r.student_full_name}`}
                      className={cn("rounded-full px-3 py-1 text-xs font-semibold", STATUS_STYLE[r.status])}
                    >
                      <option value="pending">Pending</option>
                      <option value="under_review">Under Review</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openDetail(r)}
                        className="rounded-lg p-2 text-muted hover:bg-primary/5 hover:text-primary"
                        aria-label={`View ${r.reference_no}`}
                      >
                        <Eye className="size-4" />
                      </button>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => removeRow(r)}
                          className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600"
                          aria-label={`Delete ${r.reference_no}`}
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

      <AdminModal
        open={Boolean(selected)}
        title={selected ? `Application ${selected.reference_no}` : ""}
        onClose={() => setSelected(null)}
        maxWidth="max-w-3xl"
      >
        {selected && (
          <div className="space-y-6 text-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-line bg-bg/50 p-4 space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">Student Details</p>
                <p className="font-semibold text-primary text-base">{selected.student_full_name}</p>
                <p>Class: <strong>{selected.class_applying_for}</strong></p>
                <p>DOB: {selected.date_of_birth}</p>
                <p>Gender: {selected.gender}</p>
                <p>Nationality: {selected.nationality}</p>
                {selected.previous_school && <p>Previous School: {selected.previous_school}</p>}
              </div>
              <div className="rounded-xl border border-line bg-bg/50 p-4 space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">Guardian Details</p>
                <p className="font-semibold text-primary text-base">{selected.guardian_full_name}</p>
                <p>Relationship: {selected.relationship}</p>
                <p>Phone: <a href={`tel:${selected.phone}`} className="underline">{selected.phone}</a></p>
                <p>Email: <a href={`mailto:${selected.email}`} className="underline">{selected.email}</a></p>
                <p>Address: {selected.residential_address}</p>
              </div>
            </div>

            {selected.additional_notes && (
              <div className="rounded-xl border border-line p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">Additional Notes</p>
                <p className="mt-1 whitespace-pre-wrap text-ink">{selected.additional_notes}</p>
              </div>
            )}

            <div className="rounded-xl border border-line p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Uploaded Documents</p>
              {selected.admission_documents.length === 0 ? (
                <p className="mt-2 text-muted">No documents attached.</p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {selected.admission_documents.map((doc) => (
                    <li key={doc.id} className="flex items-center justify-between rounded-lg bg-bg px-3 py-2">
                      <span className="inline-flex items-center gap-2 font-medium text-primary">
                        <FileText className="size-4 text-accent-600" />
                        {doc.file_name}
                        <span className="text-xs text-muted">({Math.round(doc.size_bytes / 1024)} KB)</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => openDocument(doc)}
                        className="text-xs font-semibold text-primary underline hover:text-accent-600"
                      >
                        Open Secure Link
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <form onSubmit={saveDetailStatus} className="space-y-3 rounded-xl border border-line bg-bg/40 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Update Status & Review Note</p>
              <div className="grid gap-3 sm:grid-cols-3">
                <Select
                  value={reviewStatus}
                  onChange={(e) => setReviewStatus(e.target.value as AdmissionStatus)}
                  className="min-h-11"
                >
                  <option value="pending">Pending</option>
                  <option value="under_review">Under Review</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </Select>
                <div className="sm:col-span-2">
                  <Textarea
                    value={reviewNote}
                    onChange={(e) => setReviewNote(e.target.value)}
                    placeholder="Optional internal review note…"
                    className="min-h-11"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Button type="submit" variant="gold" size="sm" disabled={saving}>
                  {saving ? "Saving…" : "Save Status Update"}
                </Button>
              </div>
            </form>

            {selected.admission_status_history.length > 0 && (
              <div className="rounded-xl border border-line p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">Status History</p>
                <ul className="mt-2 divide-y divide-line">
                  {selected.admission_status_history.map((h) => (
                    <li key={h.id} className="py-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium text-primary">
                          {h.from_status ? `${h.from_status.replace("_", " ")} → ` : ""}
                          {h.to_status.replace("_", " ")}
                        </span>
                        <span className="text-xs text-muted">
                          {h.changed_by_name} • {format(new Date(h.created_at), "d MMM yyyy, HH:mm")}
                        </span>
                      </div>
                      {h.note && <p className="mt-1 text-xs text-muted">{h.note}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </AdminModal>
    </div>
  );
}
