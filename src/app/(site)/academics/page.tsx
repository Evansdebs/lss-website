import type { Metadata } from "next";
import { PageHero } from "@/components/shared/page-hero";
import { Blocks } from "@/components/shared/blocks";
import { academicPages } from "@/data/academics";

const page = academicPages[""];

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
};

export default function AcademicsPage() {
  return (
    <main id="main">
      <PageHero
        title={page.title}
        description={page.description}
        image={page.image}
        eyebrow={page.eyebrow}
        crumbs={[{ label: "Home", href: "/" }, { label: "Academics" }]}
      />
      <Blocks blocks={page.blocks} />
    </main>
  );
}
