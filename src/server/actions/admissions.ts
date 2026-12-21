"use server";

import { admissionSchema, type AdmissionFormValues } from "@/lib/validation/admissions";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { sendAdmissionEmails } from "@/lib/email/resend";

export type AdmissionSubmitResult =
  | { ok: true; referenceNo: string; submittedAt: string; persisted: boolean }
  | { ok: false; error: string };

/**
 * Validates and persists an online admission application to Supabase (`admissions`).
 * Falls back gracefully when Supabase environment variables are not configured yet.
 */
export async function submitAdmissionApplication(
  raw: AdmissionFormValues,
): Promise<AdmissionSubmitResult> {
  if (raw.website && raw.website.length > 0) {
    return { ok: false, error: "Submission rejected." };
  }

  const parsed = admissionSchema.safeParse(raw);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Please check your application details.";
    return { ok: false, error: firstIssue };
  }

  const d = parsed.data;
  const year = new Date().getFullYear();
  const randomCode = Math.floor(100000 + Math.random() * 900000);
  const referenceNo = `ADM-${year}-${randomCode}`;
  const submittedAt = new Date().toISOString();

  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { error } = await supabase.from("admissions").insert({
      reference_no: referenceNo,
      student_full_name: d.studentFullName,
      date_of_birth: d.dateOfBirth,
      gender: d.gender,
      nationality: d.nationality,
      previous_school: d.previousSchool || null,
      class_applying_for: d.classApplyingFor,
      guardian_full_name: d.guardianFullName,
      relationship: d.relationship,
      phone: d.phone,
      email: d.email,
      residential_address: d.residentialAddress,
      additional_notes: d.additionalNotes || null,
      consent_at: submittedAt,
    });

    if (error) {
      return { ok: false, error: "Could not save your application right now. Please try again." };
    }
    await sendAdmissionEmails({
      referenceNo,
      studentFullName: d.studentFullName,
      classApplyingFor: d.classApplyingFor,
      guardianFullName: d.guardianFullName,
      email: d.email,
      phone: d.phone,
    });
    return { ok: true, referenceNo, submittedAt, persisted: true };
  }

  await sendAdmissionEmails({
    referenceNo,
    studentFullName: d.studentFullName,
    classApplyingFor: d.classApplyingFor,
    guardianFullName: d.guardianFullName,
    email: d.email,
    phone: d.phone,
  });

  return { ok: true, referenceNo, submittedAt, persisted: false };
}
