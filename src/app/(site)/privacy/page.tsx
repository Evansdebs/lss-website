import type { Metadata } from "next";
import { Breadcrumbs, Container, SampleBadge, Section } from "@/components/ui/primitives";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = { title: "Privacy Policy", description: "How we collect, use, and protect personal information." };

export default function PrivacyPage() {
  return (
    <main id="main">
      <div className="bg-primary py-14 text-white">
        <Container className="max-w-3xl">
          <Breadcrumbs light items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]} />
          <h1 className="mt-5 text-3xl text-white md:text-5xl">Privacy Policy</h1>
          <SampleBadge className="mt-4" />
        </Container>
      </div>
      <Section className="bg-white">
        <Container className="max-w-3xl space-y-6 text-ink">
          <p>
            {siteConfig.name} is committed to protecting the privacy of students, parents, guardians, staff, and website visitors in accordance with Ghana&apos;s Data Protection Act, 2012 (Act 843).
          </p>
          <h2 className="text-2xl">1. Information We Collect</h2>
          <p className="text-muted">
            We collect only the information necessary to process admission applications, respond to contact enquiries, and communicate with families.
          </p>
          <h2 className="text-2xl">2. Children&apos;s Data Protection</h2>
          <p className="text-muted">
            Student records and supporting documents submitted through the online admissions portal are stored in access-controlled databases and private storage. They are never exposed publicly and are accessible only to authorised school administrators.
          </p>
          <h2 className="text-2xl">3. Contact & Data Requests</h2>
          <p className="text-muted">
            Parents and guardians may request access to, correction of, or deletion of their submitted records by contacting {siteConfig.contact.email}.
          </p>
        </Container>
      </Section>
    </main>
  );
}
