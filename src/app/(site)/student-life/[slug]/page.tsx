import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/shared/page-hero";
import { Blocks } from "@/components/shared/blocks";
import { buildPageMetadata, getWebsiteSettings } from "@/lib/data/public";
import { resolveSitePage } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const route = `/student-life/${slug}`;
  const settings = await getWebsiteSettings();
  const page = resolveSitePage(settings.homepage_config, route);
  return page ? buildPageMetadata(route, page.title, page.description, page.image) : {};
}

export default async function StudentLifeSubPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const route = `/student-life/${slug}`;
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
        crumbs={[{ label: "Home", href: "/" }, { label: "Student Life", href: "/student-life" }, { label: page.title }]}
      />
      <Blocks blocks={page.blocks} />
    </main>
  );
}
