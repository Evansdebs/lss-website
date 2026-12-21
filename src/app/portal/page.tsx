import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Container, SampleBadge } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Student & Parent Portal",
  description: "Future student and parent portal.",
};

export default function PortalPage() {
  return (
    <main id="main" className="grid min-h-svh place-items-center bg-bg px-5 py-16">
      <Container className="max-w-lg rounded-[var(--radius-media)] border border-line bg-white p-8 text-center shadow-[var(--shadow-card)] sm:p-12">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary text-accent">
          <Lock className="size-7" aria-hidden />
        </div>
        <SampleBadge className="mt-6" />
        <h1 className="mt-4 text-3xl">Student &amp; Parent Portal</h1>
        <p className="mt-3 text-muted">
          This portal is reserved for future student and parent accounts (termly reports, attendance, and fee statements).
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/" variant="primary">Return Home</ButtonLink>
          <ButtonLink href="/admin" variant="outline">Staff Admin Login</ButtonLink>
        </div>
      </Container>
    </main>
  );
}
