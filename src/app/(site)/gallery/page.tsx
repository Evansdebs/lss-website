import type { Metadata } from "next";
import { PageHero } from "@/components/shared/page-hero";
import { GalleryBrowser } from "@/components/gallery/gallery-browser";
import { Container, Section } from "@/components/ui/primitives";
import { buildPageMetadata, getPublishedGallery, getWebsiteSettings } from "@/lib/data/public";
import { resolveSitePage } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getWebsiteSettings();
  const page = resolveSitePage(settings.homepage_config, "/gallery")!;
  return buildPageMetadata("/gallery", page.title, page.description, page.image);
}

export default async function GalleryPage() {
  const [settings, items] = await Promise.all([getWebsiteSettings(), getPublishedGallery()]);
  const page = resolveSitePage(settings.homepage_config, "/gallery")!;

  return (
    <main id="main">
      <PageHero
        title={page.title}
        description={page.description}
        image={page.image}
        eyebrow={page.eyebrow}
        crumbs={[{ label: "Home", href: "/" }, { label: page.title }]}
      />
      <Section>
        <Container>
          <GalleryBrowser items={items} />
        </Container>
      </Section>
    </main>
  );
}
