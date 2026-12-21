import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdmissionsManager, type AdmissionRecord } from "@/components/admin/admissions-manager";

export const dynamic = "force-dynamic";

export default async function AdminAdmissionsPage() {
  const session = await getAdminSession();
  if (!session || !["super_admin", "admin"].includes(session.role)) {
    redirect("/admin");
  }

  const supabase = await createSupabaseServerClient();
  let rows: AdmissionRecord[] = [];

  if (supabase) {
    const { data } = await supabase
      .from("admissions")
      .select(`
        id, reference_no, student_full_name, date_of_birth, gender, nationality,
        previous_school, class_applying_for, guardian_full_name, relationship,
        phone, email, residential_address, additional_notes, status, created_at,
        admission_documents (id, file_name, storage_path, mime_type, size_bytes),
        admission_status_history (id, from_status, to_status, note, created_at, profiles(full_name))
      `)
      .order("created_at", { ascending: false });

    if (data) {
      rows = data.map((row) => ({
        ...row,
        admission_documents: row.admission_documents ?? [],
        admission_status_history: (row.admission_status_history ?? []).map((h) => {
          const prof = Array.isArray(h.profiles) ? h.profiles[0] : h.profiles;
          return {
            id: h.id,
            from_status: h.from_status,
            to_status: h.to_status,
            note: h.note,
            created_at: h.created_at,
            changed_by_name: prof?.full_name ?? "Admin",
          };
        }),
      })) as AdmissionRecord[];
    }
  }

  return <AdmissionsManager initialRows={rows} canDelete={session.role === "super_admin"} />;
}
