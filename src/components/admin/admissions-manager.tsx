"use client";
import { useMemo, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { Input, Select } from "@/components/ui/form-controls";
import { SampleBadge } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type Status = "pending" | "under_review" | "approved" | "rejected";
type AdmissionRow = {
  id: string;
  referenceNo: string;
  studentName: string;
  classApplyingFor: string;
  guardianName: string;
  phone: string;
  status: Status;
  submittedAt: string;
};

const INITIAL: AdmissionRow[] = [
  { id: "1", referenceNo: "ADM-2026-482190", studentName: "Sample Applicant A", classApplyingFor: "Basic 1 (Primary)", guardianName: "Parent A (Sample)", phone: "+233 XX XXX XXXX", status: "pending", submittedAt: "2026-12-18" },
  { id: "2", referenceNo: "ADM-2026-482191", studentName: "Sample Applicant B", classApplyingFor: "JHS 1", guardianName: "Parent B (Sample)", phone: "+233 XX XXX XXXX", status: "under_review", submittedAt: "2026-12-16" },
  { id: "3", referenceNo: "ADM-2026-482192", studentName: "Sample Applicant C", classApplyingFor: "Kindergarten 1", guardianName: "Parent C (Sample)", phone: "+233 XX XXX XXXX", status: "approved", submittedAt: "2026-12-12" },
];

const STATUS_STYLE: Record<Status, string> = {
  pending: "bg-amber-100 text-amber-800",
  under_review: "bg-blue-100 text-blue-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800",
};

export function AdmissionsManager() {
  const [rows, setRows] = useState<AdmissionRow[]>(INITIAL);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      const sOk = statusFilter === "all" || r.status === statusFilter;
      const qOk = !q || r.studentName.toLowerCase().includes(q) || r.referenceNo.toLowerCase().includes(q) || r.guardianName.toLowerCase().includes(q);
      return sOk && qOk;
    });
  }, [rows, query, statusFilter]);

  const updateStatus = (id: string, next: Status) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status: next } : r)));
    toast.success(`Application status updated to ${next.replace("_", " ")}`);
  };

  const removeRow = (row: AdmissionRow) => {
    if (!window.confirm(`Delete application ${row.referenceNo} for ${row.studentName}? This action cannot be undone.`)) return;
    setRows((prev) => prev.filter((r) => r.id !== row.id));
    toast.success("Application removed");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl">Manage Admissions</h1>
          <p className="mt-1 text-sm text-muted">Review incoming applications and update admission status. <SampleBadge className="ml-1" /></p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by reference, student, or guardian…" className="min-h-11 pl-10" />
        </div>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="min-h-11 sm:w-48" aria-label="Filter by status">
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="under_review">Under Review</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </Select>
      </div>

      <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]">
        <table className="w-full min-w-[48rem] text-left text-sm">
          <thead className="border-b border-line bg-bg text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-5 py-3.5">Reference</th>
              <th className="px-5 py-3.5">Student</th>
              <th className="px-5 py-3.5">Class</th>
              <th className="px-5 py-3.5">Guardian</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((r) => (
              <tr key={r.id} className="hover:bg-bg/60">
                <td className="px-5 py-4 font-mono text-xs font-semibold text-primary">{r.referenceNo}</td>
                <td className="px-5 py-4 font-semibold text-primary">{r.studentName}</td>
                <td className="px-5 py-4 text-muted">{r.classApplyingFor}</td>
                <td className="px-5 py-4 text-muted">{r.guardianName}</td>
                <td className="px-5 py-4">
                  <select
                    value={r.status}
                    onChange={(e) => updateStatus(r.id, e.target.value as Status)}
                    aria-label={`Status for ${r.studentName}`}
                    className={cn("rounded-full px-3 py-1 text-xs font-semibold", STATUS_STYLE[r.status])}
                  >
                    <option value="pending">Pending</option>
                    <option value="under_review">Under Review</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </td>
                <td className="px-5 py-4 text-right">
                  <button type="button" onClick={() => removeRow(r)} className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${r.referenceNo}`}>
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
