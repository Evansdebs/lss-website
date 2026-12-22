import type { Metadata } from "next";
import { PageHero } from "@/components/shared/page-hero";
import { Blocks } from "@/components/shared/blocks";
import { buildPageMetadata, getWebsiteSettings } from "@/lib/data/public";
import { resolveSitePage } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getWebsiteSettings();
  const page = resolveSitePage(settings.homepage_config, "/student-life")!;
  return buildPageMetadata("/student-life", page.title, page.description, page.image);
}

export default async function StudentLifePage() {
  const settings = await getWebsiteSettings();
  const page = resolveSitePage(settings.homepage_config, "/student-life")!;

  return (
    <main id="main">
      <PageHero
        title={page.title}
        description={page.description}
        image={page.image}
        eyebrow={page.eyebrow}
        crumbs={[{ label: "Home", href: "/" }, { label: page.title }]}
      />
      <Blocks blocks={page.blocks} />
    </main>
  );
}
