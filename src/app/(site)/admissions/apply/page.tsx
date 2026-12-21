import type { Metadata } from "next";
import { PageHero } from "@/components/shared/page-hero";
import { ApplicationWizard } from "@/components/forms/application-wizard";
import { Container, Section } from "@/components/ui/primitives";
import { IMAGES } from "@/data/home";

export const metadata: Metadata = {
  title: "Online Application",
  description: "Submit an online admission application for your child.",
};

export default function ApplyPage() {
  return (
    <main id="main">
      <PageHero
        title="Online Application"
        description="Complete the four-step form below to apply. You will receive an application reference number immediately upon submission."
        image={IMAGES.ict}
        eyebrow="Apply Now"
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Admissions", href: "/admissions" },
          { label: "Apply Online" },
        ]}
      />
      <Section>
        <Container>
          <ApplicationWizard />
        </Container>
      </Section>
    </main>
  );
}
