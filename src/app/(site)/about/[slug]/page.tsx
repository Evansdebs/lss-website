import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/shared/page-hero";
import { Blocks } from "@/components/shared/blocks";
import { aboutPages } from "@/data/about";

export function generateStaticParams() {
  return Object.keys(aboutPages)
    .filter((slug) => slug !== "")
    .map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = aboutPages[slug];
  if (!page) return {};
  return { title: page.title, description: page.description };
}

export default async function AboutSubPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = aboutPages[slug];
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
          { label: "About Us", href: "/about" },
          { label: page.title },
        ]}
      />
      <Blocks blocks={page.blocks} />
    </main>
  );
}
