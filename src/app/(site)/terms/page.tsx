import type { Metadata } from "next";
import { Breadcrumbs, Container, SampleBadge, Section } from "@/components/ui/primitives";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = { title: "Terms & Conditions", description: "Terms of use for our school website." };

export default function TermsPage() {
  return (
    <main id="main">
      <div className="bg-primary py-14 text-white">
        <Container className="max-w-3xl">
          <Breadcrumbs light items={[{ label: "Home", href: "/" }, { label: "Terms & Conditions" }]} />
          <h1 className="mt-5 text-3xl text-white md:text-5xl">Terms &amp; Conditions</h1>
          <SampleBadge className="mt-4" />
        </Container>
      </div>
      <Section className="bg-white">
        <Container className="max-w-3xl space-y-6 text-ink">
          <p>
            By using the {siteConfig.name} website, you agree to use its information and online forms lawfully and respectfully.
          </p>
          <h2 className="text-2xl">1. Admissions Applications</h2>
          <p className="text-muted">
            Submitting an online admission application does not guarantee placement. Offers of admission are subject to assessment, verification of documents, and available places.
          </p>
          <h2 className="text-2xl">2. Content & Accuracy</h2>
          <p className="text-muted">
            While we strive to keep term dates, fees, and announcements accurate and up to date, official notices issued directly by the school administration take precedence.
          </p>
        </Container>
      </Section>
    </main>
  );
}
