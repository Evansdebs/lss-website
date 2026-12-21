import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/shared/page-hero";
import { Blocks } from "@/components/shared/blocks";
import { studentLifePages } from "@/data/student-life";

export function generateStaticParams() {
  return Object.keys(studentLifePages).filter((s) => s !== "").map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = studentLifePages[slug];
  return page ? { title: page.title, description: page.description } : {};
}

export default async function StudentLifeSubPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = studentLifePages[slug];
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
