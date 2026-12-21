import type { Metadata } from "next";
import { PageHero } from "@/components/shared/page-hero";
import { NewsBrowser } from "@/components/news/news-browser";
import { Container, Section } from "@/components/ui/primitives";
import { IMAGES } from "@/data/home";
import { getNewsCategories, getPublishedNews } from "@/lib/data/public";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Latest News",
  description: "News, stories, and announcements from our school community.",
};

export default async function NewsPage() {
  const [articles, categories] = await Promise.all([getPublishedNews(), getNewsCategories()]);
  return (
    <main id="main">
      <PageHero
        title="News & Announcements"
        description="Stay up to date with the latest stories, achievements, and notices from across our campus."
        image={IMAGES.science}
        eyebrow="School News"
        crumbs={[{ label: "Home", href: "/" }, { label: "News" }]}
      />
      <Section>
        <Container>
          <NewsBrowser articles={articles} categories={categories} />
        </Container>
      </Section>
    </main>
  );
}
