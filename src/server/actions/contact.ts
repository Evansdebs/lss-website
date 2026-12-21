"use server";

import { contactSchema, type ContactFormValues } from "@/lib/validation/contact";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { sendContactNotification } from "@/lib/email/resend";

export type ContactSubmitResult = { ok: true; persisted: boolean } | { ok: false; error: string };

/**
 * Validates and persists a contact enquiry to Supabase (`contact_messages`).
 * Falls back gracefully when Supabase environment variables are not configured yet.
 */
export async function submitContactMessage(raw: ContactFormValues): Promise<ContactSubmitResult> {
  if (raw.website && raw.website.length > 0) {
    return { ok: false, error: "Submission rejected." };
  }
  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check your message." };
  }

  const d = parsed.data;
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { error } = await supabase.from("contact_messages").insert({
      name: d.name,
      email: d.email,
      phone: d.phone || null,
      subject: d.subject,
      message: d.message,
    });
    if (error) {
      return { ok: false, error: "Could not send your message right now. Please try again." };
    }
    await sendContactNotification(d);
    return { ok: true, persisted: true };
  }

  await sendContactNotification(d);
  return { ok: true, persisted: false };
}
