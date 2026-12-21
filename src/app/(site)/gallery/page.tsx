import type { Metadata } from "next";
import { PageHero } from "@/components/shared/page-hero";
import { GalleryBrowser } from "@/components/gallery/gallery-browser";
import { Container, Section } from "@/components/ui/primitives";
import { galleryPhotos, galleryVideos } from "@/data/gallery";
import { IMAGES } from "@/data/home";

export const metadata: Metadata = {
  title: "Photo & Video Gallery",
  description: "Explore moments from our campus, classrooms, sports, and student life.",
};

export default function GalleryPage() {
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
          <GalleryBrowser photos={galleryPhotos} videos={galleryVideos} />
        </Container>
      </Section>
    </main>
  );
}
