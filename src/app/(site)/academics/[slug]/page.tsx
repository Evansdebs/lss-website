import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/shared/page-hero";
import { Blocks } from "@/components/shared/blocks";
import { academicPages } from "@/data/academics";

export function generateStaticParams() {
  return Object.keys(academicPages)
    .filter((slug) => slug !== "")
    .map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = academicPages[slug];
  if (!page) return {};
  return { title: page.title, description: page.description };
}

export default async function AcademicsSubPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = academicPages[slug];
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
          { label: "Academics", href: "/academics" },
          { label: page.title },
        ]}
      />
      <Blocks blocks={page.blocks} />
    </main>
  );
}
