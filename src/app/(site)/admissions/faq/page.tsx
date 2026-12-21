import type { Metadata } from "next";
import { PageHero } from "@/components/shared/page-hero";
import { FaqAccordion } from "@/components/shared/faq-accordion";
import { ButtonLink } from "@/components/ui/button";
import { Container, Section, SectionHeading } from "@/components/ui/primitives";
import { admissionFaqs } from "@/data/admissions";
import { IMAGES } from "@/data/home";

export const metadata: Metadata = {
  title: "Admissions FAQs",
  description: "Frequently asked questions about applying to our school.",
};

export default function AdmissionsFaqPage() {
  return (
    <main id="main">
      <PageHero
        title="Frequently Asked Questions"
        description="Answers to the most common questions from prospective parents and guardians."
        image={IMAGES.friends}
        eyebrow="Admissions Help"
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Admissions", href: "/admissions" },
          { label: "FAQs" },
        ]}
      />
      <Section>
        <Container className="max-w-3xl">
          <SectionHeading align="center" eyebrow="Questions & Answers" title="Everything parents ask" />
          <div className="mt-10">
            <FaqAccordion items={admissionFaqs} />
          </div>
          <div className="mt-12 rounded-[var(--radius-card)] bg-primary p-8 text-center text-white">
            <h2 className="text-2xl text-white">Still have questions?</h2>
            <p className="mt-2 text-white/75">Our admissions team is happy to help.</p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href="/contact" variant="gold">Contact Us</ButtonLink>
              <ButtonLink href="/admissions/apply" variant="ghostLight">Apply Online</ButtonLink>
            </div>
          </div>
        </Container>
      </Section>
    </main>
  );
}
