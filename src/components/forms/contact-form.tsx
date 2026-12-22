"use client";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Send } from "lucide-react";
import { toast } from "sonner";
import { contactSchema, type ContactFormValues } from "@/lib/validation/contact";
import { submitContactMessage } from "@/server/actions/contact";
import { Button } from "@/components/ui/button";
import { FormField, Input, Textarea } from "@/components/ui/form-controls";

export function ContactForm({
  heading = "Send us a message",
  subtitle = "Have a question about admissions, academics, or visiting our campus? Write to us below.",
}: {
  heading?: string;
  subtitle?: string;
} = {}) {
  const [sent, setSent] = useState(false);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", phone: "", subject: "", message: "", website: "" },
  });

  const onSubmit = (values: ContactFormValues) => {
    startTransition(async () => {
      const res = await submitContactMessage(values);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Message sent! We will respond shortly.");
      setSent(true);
      reset();
    });
  };

  if (sent) {
    return (
      <div className="rounded-[var(--radius-card)] border border-line bg-white p-8 text-center shadow-[var(--shadow-soft)]">
        <div className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="size-8" aria-hidden />
        </div>
        <h3 className="mt-5 text-2xl">Thank you for reaching out</h3>
        <p className="mt-2 text-muted">Your message has been received. Our school office will get back to you soon.</p>
        <Button type="button" variant="outline" className="mt-6" onClick={() => setSent(false)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-5 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-card)] sm:p-8"
    >
      <input type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden {...register("website")} />
      <div>
        <h2 className="text-2xl">{heading}</h2>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="c-name" label="Full Name" required error={errors.name?.message}>
          <Input id="c-name" placeholder="Your full name" aria-invalid={!!errors.name} {...register("name")} />
        </FormField>
        <FormField id="c-email" label="Email Address" required error={errors.email?.message}>
          <Input id="c-email" type="email" placeholder="you@example.com" aria-invalid={!!errors.email} {...register("email")} />
        </FormField>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="c-phone" label="Telephone (Optional)" error={errors.phone?.message}>
          <Input id="c-phone" type="tel" placeholder="+233 XX XXX XXXX" {...register("phone")} />
        </FormField>
        <FormField id="c-subject" label="Subject" required error={errors.subject?.message}>
          <Input id="c-subject" placeholder="e.g. Admissions enquiry" aria-invalid={!!errors.subject} {...register("subject")} />
        </FormField>
      </div>

      <FormField id="c-message" label="Message" required error={errors.message?.message}>
        <Textarea id="c-message" placeholder="How can we help you?" aria-invalid={!!errors.message} {...register("message")} />
      </FormField>

      <Button type="submit" variant="gold" disabled={isPending} className="w-full sm:w-auto">
        <Send className="size-4" aria-hidden /> {isPending ? "Sending…" : "Send Message"}
      </Button>
    </form>
  );
}
