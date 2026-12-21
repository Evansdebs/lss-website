import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(120),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z.string().trim().max(25).optional().or(z.literal("")),
  subject: z.string().trim().min(3, "Please enter a subject").max(150),
  message: z.string().trim().min(10, "Please enter at least 10 characters").max(2000),
  website: z.string().max(0).optional(), // honeypot
});

export type ContactFormValues = z.infer<typeof contactSchema>;
