import type { Metadata } from "next";
import { PageHero } from "@/components/shared/page-hero";
import { Blocks } from "@/components/shared/blocks";
import { aboutPages } from "@/data/about";

const page = aboutPages[""];

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
};

export default function AboutPage() {
  return (
    <main id="main">
      <PageHero
        title={page.title}
        description={page.description}
        image={page.image}
        eyebrow={page.eyebrow}
        crumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}
      />
      <Blocks blocks={page.blocks} />
    </main>
  );
}
