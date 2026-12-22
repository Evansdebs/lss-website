import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/shared/page-hero";
import { Blocks } from "@/components/shared/blocks";
import { buildPageMetadata, getWebsiteSettings } from "@/lib/data/public";
import { resolveSitePage } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const route = `/admissions/${slug}`;
  const settings = await getWebsiteSettings();
  const page = resolveSitePage(settings.homepage_config, route);
  if (!page) return {};
  return buildPageMetadata(route, page.title, page.description, page.image);
}

export default async function AdmissionsSubPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const route = `/admissions/${slug}`;
  const settings = await getWebsiteSettings();
  const page = resolveSitePage(settings.homepage_config, route);
  if (!page) notFound();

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
      <Blocks blocks={page.blocks} />
    </main>
  );
}
