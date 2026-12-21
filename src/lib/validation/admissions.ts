import { z } from "zod";

export const step1Schema = z.object({
  studentFullName: z.string().trim().min(2, "Please enter the student's full name").max(120),
  dateOfBirth: z.string().min(1, "Please enter the student's date of birth"),
  gender: z.enum(["Female", "Male"], { message: "Please select a gender" }),
  nationality: z.string().trim().min(2, "Please enter nationality").max(80),
  previousSchool: z.string().trim().max(150).optional().or(z.literal("")),
  classApplyingFor: z.string().min(1, "Please select the class applying for"),
});

export const step2Schema = z.object({
  guardianFullName: z.string().trim().min(2, "Please enter parent or guardian's full name").max(120),
  relationship: z.enum(["Mother", "Father", "Legal Guardian", "Other"], {
    message: "Please select relationship to student",
  }),
  phone: z
    .string()
    .trim()
    .min(9, "Please enter a valid telephone number")
    .max(20, "Telephone number is too long"),
  email: z.string().trim().email("Please enter a valid email address"),
  residentialAddress: z.string().trim().min(5, "Please enter your residential address").max(250),
});

export const step3Schema = z.object({
  additionalNotes: z.string().trim().max(1000, "Maximum 1000 characters").optional().or(z.literal("")),
  documentNames: z.array(z.string()).max(5, "Maximum 5 documents").optional(),
});

export const step4Schema = z.object({
  consent: z.boolean().refine((v) => v === true, {
    message: "You must confirm consent to submit this application",
  }),
  website: z.string().max(0).optional(), // honeypot
});

export const admissionSchema = step1Schema
  .merge(step2Schema)
  .merge(step3Schema)
  .merge(step4Schema);

export type AdmissionFormValues = z.infer<typeof admissionSchema>;
