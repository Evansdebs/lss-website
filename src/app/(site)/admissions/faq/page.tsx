import type { Metadata } from "next";
import { PageHero } from "@/components/shared/page-hero";
import { FaqAccordion } from "@/components/shared/faq-accordion";
import { ButtonLink } from "@/components/ui/button";
import { Container, Section, SectionHeading } from "@/components/ui/primitives";
import { admissionFaqs } from "@/data/admissions";
import { buildPageMetadata, getPublishedFaqs, getWebsiteSettings } from "@/lib/data/public";
import { resolveGlobalCopy, resolveSitePage } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getWebsiteSettings();
  const page = resolveSitePage(settings.homepage_config, "/admissions/faq")!;
  return buildPageMetadata("/admissions/faq", page.title, page.description, page.image);
}

export default async function AdmissionsFaqPage() {
  const [settings, dbFaqs] = await Promise.all([getWebsiteSettings(), getPublishedFaqs()]);
  const page = resolveSitePage(settings.homepage_config, "/admissions/faq")!;
  const globalCopy = resolveGlobalCopy(settings.homepage_config);

  const items =
    dbFaqs.length > 0
      ? dbFaqs.map((f) => ({ q: f.question, a: f.answer }))
      : admissionFaqs;

  return (
    <main id="main">
      <PageHero
        title={page.title}
        description={page.description}
        image={page.image}
        eyebrow={page.eyebrow}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Admissions", href: "/admissions" },
          { label: page.title },
        ]}
      />
      <Section>
        <Container className="max-w-3xl">
          <SectionHeading
            align="center"
            eyebrow={globalCopy.faq_section_eyebrow}
            title={globalCopy.faq_section_title}
          />
          <div className="mt-10">
            <FaqAccordion items={items} />
          </div>
          <div className="mt-12 rounded-[var(--radius-card)] bg-primary p-8 text-center text-white">
            <h2 className="text-2xl text-white">{globalCopy.faq_cta_heading}</h2>
            <p className="mt-2 text-white/75">{globalCopy.faq_cta_text}</p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              {globalCopy.faq_cta_btn1_label && (
                <ButtonLink href={globalCopy.faq_cta_btn1_href || "/contact"} variant="gold">
                  {globalCopy.faq_cta_btn1_label}
                </ButtonLink>
              )}
              {globalCopy.faq_cta_btn2_label && (
                <ButtonLink href={globalCopy.faq_cta_btn2_href || "/admissions/apply"} variant="ghostLight">
                  {globalCopy.faq_cta_btn2_label}
                </ButtonLink>
              )}
            </div>
          </div>
        </Container>
      </Section>
    </main>
  );
}
