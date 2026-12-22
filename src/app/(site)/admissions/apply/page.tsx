import type { Metadata } from "next";
import { PageHero } from "@/components/shared/page-hero";
import { ApplicationWizard } from "@/components/forms/application-wizard";
import { Container, Section } from "@/components/ui/primitives";
import { buildPageMetadata, getWebsiteSettings } from "@/lib/data/public";
import { resolveGlobalCopy, resolveSitePage } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getWebsiteSettings();
  const page = resolveSitePage(settings.homepage_config, "/admissions/apply")!;
  return buildPageMetadata("/admissions/apply", page.title, page.description, page.image);
}

export default async function ApplyPage() {
  const settings = await getWebsiteSettings();
  const page = resolveSitePage(settings.homepage_config, "/admissions/apply")!;
  const globalCopy = resolveGlobalCopy(settings.homepage_config);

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
        <Container>
          <ApplicationWizard classList={globalCopy.apply_classes} />
        </Container>
      </Section>
    </main>
  );
}
