import type { Metadata } from "next";
import { PageHero } from "@/components/shared/page-hero";
import { GalleryBrowser } from "@/components/gallery/gallery-browser";
import { Container, Section } from "@/components/ui/primitives";
import { IMAGES } from "@/data/home";
import { getPublishedGallery } from "@/lib/data/public";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Photo & Video Gallery",
  description: "Explore moments from our campus, classrooms, sports, and student life.",
};

export default async function GalleryPage() {
  const items = await getPublishedGallery();
  return (
    <main id="main">
      <PageHero
        title="Photo & Video Gallery"
        description="A glimpse into daily life, learning, sports, and celebrations across our campus."
        image={IMAGES.hero}
        eyebrow="Campus Moments"
        crumbs={[{ label: "Home", href: "/" }, { label: "Gallery" }]}
      />
      <Section>
        <Container>
          <GalleryBrowser items={items} />
        </Container>
      </Section>
    </main>
  );
}
