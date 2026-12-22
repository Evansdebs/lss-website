import type { Metadata } from "next";
import { PageHero } from "@/components/shared/page-hero";
import { NewsBrowser } from "@/components/news/news-browser";
import { Container, Section } from "@/components/ui/primitives";
import { buildPageMetadata, getNewsCategories, getPublishedNews, getWebsiteSettings } from "@/lib/data/public";
import { resolveSitePage } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getWebsiteSettings();
  const page = resolveSitePage(settings.homepage_config, "/news")!;
  return buildPageMetadata("/news", page.title, page.description, page.image);
}

export default async function NewsPage() {
  const [settings, articles, categories] = await Promise.all([
    getWebsiteSettings(),
    getPublishedNews(),
    getNewsCategories(),
  ]);
  const page = resolveSitePage(settings.homepage_config, "/news")!;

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
          <NewsBrowser articles={articles} categories={categories} />
        </Container>
      </Section>
    </main>
  );
}
