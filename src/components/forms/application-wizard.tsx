"use client";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, FileText, ShieldCheck, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { admissionSchema, type AdmissionFormValues } from "@/lib/validation/admissions";
import { submitAdmissionApplication } from "@/server/actions/admissions";
import { classOptions } from "@/data/admissions";
import { Button, ButtonLink } from "@/components/ui/button";
import { FormField, Input, Select, Textarea } from "@/components/ui/form-controls";
import { cn } from "@/lib/utils";

const STEPS = [
  { id: 1, title: "Student Info", fields: ["studentFullName", "dateOfBirth", "gender", "nationality", "previousSchool", "classApplyingFor"] as const },
  { id: 2, title: "Parent / Guardian", fields: ["guardianFullName", "relationship", "phone", "email", "residentialAddress"] as const },
  { id: 3, title: "Additional & Docs", fields: ["additionalNotes"] as const },
  { id: 4, title: "Review & Submit", fields: ["consent"] as const },
];

const MAX_FILE_MB = 5;
const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png"];

type UploadedDoc = { name: string; size: number; progress: number };

export function ApplicationWizard({ classList }: { classList?: readonly string[] } = {}) {
  const availableClasses = classList && classList.length > 0 ? classList : classOptions;
  const [step, setStep] = useState(0);
  const [docs, setDocs] = useState<UploadedDoc[]>([]);
  const [submitted, setSubmitted] = useState<{ referenceNo: string; studentName: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    trigger,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<AdmissionFormValues>({
    resolver: zodResolver(admissionSchema),
    mode: "onTouched",
    defaultValues: {
      nationality: "Ghanaian",
      previousSchool: "",
      additionalNotes: "",
      documentNames: [],
      consent: false,
      website: "",
    },
  });

  const nextStep = async () => {
    const valid = await trigger([...STEPS[step].fields]);
    if (!valid) {
      toast.error("Please complete all required fields before continuing.");
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
    window.scrollTo({ top: 220, behavior: "smooth" });
  };

  const prevStep = () => {
    setStep((s) => Math.max(s - 1, 0));
    window.scrollTo({ top: 220, behavior: "smooth" });
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const incoming = Array.from(files);
    if (docs.length + incoming.length > 5) {
      toast.error("You can attach up to 5 supporting documents.");
      return;
    }
    for (const file of incoming) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        toast.error(`${file.name}: Only PDF, JPG, and PNG files are allowed.`);
        continue;
      }
      if (file.size > MAX_FILE_MB * 1024 * 1024) {
        toast.error(`${file.name}: File must be ${MAX_FILE_MB} MB or smaller.`);
        continue;
      }
      setDocs((prev) => {
        const next = [...prev, { name: file.name, size: file.size, progress: 35 }];
        setValue("documentNames", next.map((d) => d.name));
        return next;
      });
      // Smooth progress feedback (in Phase 9 this tracks the Supabase signed-URL upload)
      setTimeout(() => {
        setDocs((prev) => prev.map((d) => (d.name === file.name ? { ...d, progress: 100 } : d)));
      }, 450);
    }
  };

  const removeDoc = (name: string) => {
    setDocs((prev) => {
      const next = prev.filter((d) => d.name !== name);
      setValue("documentNames", next.map((d) => d.name));
      return next;
    });
  };

  const onSubmit = (values: AdmissionFormValues) => {
    startTransition(async () => {
      const res = await submitAdmissionApplication({
        ...values,
        documentNames: docs.map((d) => d.name),
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Application submitted successfully!");
      setSubmitted({ referenceNo: res.referenceNo, studentName: values.studentFullName });
      window.scrollTo({ top: 180, behavior: "smooth" });
    });
  };

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto max-w-2xl rounded-[var(--radius-media)] border border-line bg-white p-8 text-center shadow-[var(--shadow-card)] md:p-12"
      >
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="size-9" aria-hidden />
        </div>
        <h2 className="mt-6 text-2xl md:text-3xl">Application Received</h2>
        <p className="mt-3 text-muted">
          Thank you for applying for <strong className="text-primary">{submitted.studentName}</strong>. Our admissions office will review your application and contact you shortly.
        </p>
        <div className="mt-6 rounded-2xl border border-dashed border-accent-600/50 bg-accent-100/40 px-6 py-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">Application Reference Number</p>
          <p className="mt-1 font-[family-name:var(--font-heading)] text-2xl font-extrabold tracking-wide text-primary">
            {submitted.referenceNo}
          </p>
        </div>
        <p className="mt-4 text-sm text-muted">Please save this reference number for all future correspondence.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/" variant="primary">Return Home</ButtonLink>
          <ButtonLink href="/admissions/process" variant="outline">View Next Steps</ButtonLink>
        </div>
      </motion.div>
    );
  }

  const values = getValues();

  return (
    <div className="mx-auto max-w-3xl">
      {/* Step indicator */}
      <nav aria-label="Application progress" className="mb-8">
        <ol className="grid grid-cols-4 gap-2 sm:gap-4">
          {STEPS.map((s, idx) => {
            const done = idx < step;
            const current = idx === step;
            return (
              <li key={s.id} className="flex flex-col items-center text-center">
                <div
                  className={cn(
                    "grid size-10 place-items-center rounded-full border-2 font-[family-name:var(--font-heading)] text-sm font-bold transition-all",
                    done && "border-primary bg-primary text-white",
                    current && "border-accent bg-accent text-primary shadow-[var(--shadow-soft)]",
                    !done && !current && "border-line bg-white text-muted",
                  )}
                >
                  {done ? <Check className="size-5" aria-hidden /> : s.id}
                </div>
                <span className={cn("mt-2 text-xs font-semibold sm:text-sm", current ? "text-primary" : "text-muted")}>
                  {s.title}
                </span>
              </li>
            );
          })}
        </ol>
      </nav>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="rounded-[var(--radius-media)] border border-line bg-white p-6 shadow-[var(--shadow-card)] sm:p-8 md:p-10"
      >
        {/* Honeypot */}
        <input type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden {...register("website")} />

        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div key="s1" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }} className="space-y-6">
              <div>
                <h2 className="text-2xl">Step 1: Student Information</h2>
                <p className="mt-1 text-sm text-muted">Enter the prospective student&apos;s personal and academic details.</p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <FormField id="studentFullName" label="Student's Full Name" required error={errors.studentFullName?.message}>
                    <Input id="studentFullName" placeholder="e.g. Ama Mensah" aria-invalid={!!errors.studentFullName} {...register("studentFullName")} />
                  </FormField>
                </div>
                <FormField id="dateOfBirth" label="Date of Birth" required error={errors.dateOfBirth?.message}>
                  <Input id="dateOfBirth" type="date" aria-invalid={!!errors.dateOfBirth} {...register("dateOfBirth")} />
                </FormField>
                <FormField id="gender" label="Gender" required error={errors.gender?.message}>
                  <Select id="gender" aria-invalid={!!errors.gender} {...register("gender")}>
                    <option value="">Select gender…</option>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                  </Select>
                </FormField>
                <FormField id="nationality" label="Nationality" required error={errors.nationality?.message}>
                  <Input id="nationality" placeholder="e.g. Ghanaian" aria-invalid={!!errors.nationality} {...register("nationality")} />
                </FormField>
                <FormField id="classApplyingFor" label="Class Applying For" required error={errors.classApplyingFor?.message}>
                  <Select id="classApplyingFor" aria-invalid={!!errors.classApplyingFor} {...register("classApplyingFor")}>
                    <option value="">Select class…</option>
                    {availableClasses.map((c) => <option key={c} value={c}>{c}</option>)}
                  </Select>
                </FormField>
                <div className="sm:col-span-2">
                  <FormField id="previousSchool" label="Previous School" hint="Optional for Creche & Nursery applicants" error={errors.previousSchool?.message}>
                    <Input id="previousSchool" placeholder="Name of current or previous school" {...register("previousSchool")} />
                  </FormField>
                </div>
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div key="s2" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }} className="space-y-6">
              <div>
                <h2 className="text-2xl">Step 2: Parent or Guardian Information</h2>
                <p className="mt-1 text-sm text-muted">Primary contact details for admissions correspondence.</p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField id="guardianFullName" label="Full Name" required error={errors.guardianFullName?.message}>
                  <Input id="guardianFullName" placeholder="e.g. Kwame Mensah" aria-invalid={!!errors.guardianFullName} {...register("guardianFullName")} />
                </FormField>
                <FormField id="relationship" label="Relationship to Student" required error={errors.relationship?.message}>
                  <Select id="relationship" aria-invalid={!!errors.relationship} {...register("relationship")}>
                    <option value="">Select relationship…</option>
                    <option value="Mother">Mother</option>
                    <option value="Father">Father</option>
                    <option value="Legal Guardian">Legal Guardian</option>
                    <option value="Other">Other</option>
                  </Select>
                </FormField>
                <FormField id="phone" label="Telephone Number" required error={errors.phone?.message}>
                  <Input id="phone" type="tel" placeholder="+233 XX XXX XXXX" aria-invalid={!!errors.phone} {...register("phone")} />
                </FormField>
                <FormField id="email" label="Email Address" required error={errors.email?.message}>
                  <Input id="email" type="email" placeholder="parent@example.com" aria-invalid={!!errors.email} {...register("email")} />
                </FormField>
                <div className="sm:col-span-2">
                  <FormField id="residentialAddress" label="Residential Address" required error={errors.residentialAddress?.message}>
                    <Input id="residentialAddress" placeholder="Street, area, city / GPS digital address" aria-invalid={!!errors.residentialAddress} {...register("residentialAddress")} />
                  </FormField>
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="s3" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }} className="space-y-6">
              <div>
                <h2 className="text-2xl">Step 3: Additional Information & Documents</h2>
                <p className="mt-1 text-sm text-muted">Share any relevant learning or medical needs and attach supporting documents.</p>
              </div>
              <FormField
                id="additionalNotes"
                label="Relevant Medical or Educational Information"
                hint="Optional — e.g., allergies, learning support needs. Strictly confidential."
                error={errors.additionalNotes?.message}
              >
                <Textarea id="additionalNotes" placeholder="Optional notes for our admissions and pastoral care team…" {...register("additionalNotes")} />
              </FormField>

              <div className="space-y-3">
                <label className="block text-sm font-semibold text-primary">Supporting Documents (Optional)</label>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line bg-bg px-6 py-8 text-center transition hover:border-primary/40 hover:bg-white">
                  <UploadCloud className="size-8 text-accent-600" aria-hidden />
                  <span className="mt-3 text-sm font-semibold text-primary">Click to upload documents</span>
                  <span className="mt-1 text-xs text-muted">Birth certificate, report card, passport photo — PDF, JPG or PNG up to {MAX_FILE_MB} MB each (max 5 files)</span>
                  <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" className="sr-only" onChange={(e) => handleFiles(e.target.files)} />
                </label>

                {docs.length > 0 && (
                  <ul className="space-y-2">
                    {docs.map((d) => (
                      <li key={d.name} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-bg px-4 py-3 text-sm">
                        <div className="min-w-0 flex-1">
                          <p className="flex items-center gap-2 truncate font-medium text-primary">
                            <FileText className="size-4 shrink-0 text-accent-600" aria-hidden />
                            <span className="truncate">{d.name}</span>
                            <span className="text-xs text-muted">({(d.size / 1024).toFixed(0)} KB)</span>
                          </p>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-line">
                            <div className="h-full rounded-full bg-emerald-500 transition-all duration-300" style={{ width: `${d.progress}%` }} />
                          </div>
                        </div>
                        <button type="button" onClick={() => removeDoc(d.name)} aria-label={`Remove ${d.name}`} className="rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-red-600">
                          <Trash2 className="size-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="s4" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }} className="space-y-6">
              <div>
                <h2 className="text-2xl">Step 4: Review & Submit</h2>
                <p className="mt-1 text-sm text-muted">Please check your details carefully before submitting.</p>
              </div>

              <div className="grid gap-4 rounded-2xl border border-line bg-bg p-5 text-sm sm:grid-cols-2">
                <SummaryItem label="Student Name" value={values.studentFullName} />
                <SummaryItem label="Date of Birth" value={values.dateOfBirth} />
                <SummaryItem label="Gender" value={values.gender} />
                <SummaryItem label="Nationality" value={values.nationality} />
                <SummaryItem label="Class Applying For" value={values.classApplyingFor} />
                <SummaryItem label="Previous School" value={values.previousSchool || "Not specified"} />
                <SummaryItem label="Parent / Guardian" value={`${values.guardianFullName} (${values.relationship})`} />
                <SummaryItem label="Telephone" value={values.phone} />
                <SummaryItem label="Email" value={values.email} />
                <SummaryItem label="Address" value={values.residentialAddress} />
                <SummaryItem label="Documents Attached" value={docs.length > 0 ? docs.map((d) => d.name).join(", ") : "None"} />
              </div>

              <div className="rounded-2xl border border-line bg-primary/[0.03] p-5">
                <label className="flex items-start gap-3 text-sm text-ink">
                  <input type="checkbox" className="mt-1 size-4 rounded border-line accent-primary" {...register("consent")} />
                  <span>
                    I confirm that the information provided is accurate and I consent to the school processing this information for admissions purposes in accordance with Ghana&apos;s Data Protection Act, 2012 (Act 843).
                  </span>
                </label>
                {errors.consent && <p role="alert" className="mt-2 text-sm font-medium text-red-600">{errors.consent.message}</p>}
              </div>

              <p className="flex items-center gap-2 text-xs text-muted">
                <ShieldCheck className="size-4 shrink-0 text-accent-600" aria-hidden />
                Student and guardian records are strictly confidential and accessible only to authorised admissions staff.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation buttons */}
        <div className="mt-8 flex items-center justify-between gap-4 border-t border-line pt-6">
          {step > 0 ? (
            <Button type="button" variant="outline" onClick={prevStep}>
              <ArrowLeft className="size-4" /> Back
            </Button>
          ) : (
            <span />
          )}

          {step < STEPS.length - 1 ? (
            <Button type="button" variant="primary" onClick={nextStep}>
              Continue <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button type="submit" variant="gold" disabled={isPending}>
              {isPending ? "Submitting…" : "Submit Application"}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}

function SummaryItem({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-0.5 font-medium text-primary">{value || "—"}</p>
    </div>
  );
}
