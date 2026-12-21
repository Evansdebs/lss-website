import type { Metadata } from "next";
import { PageHero } from "@/components/shared/page-hero";
import { Blocks } from "@/components/shared/blocks";
import { studentLifePages } from "@/data/student-life";

const page = studentLifePages[""];
export const metadata: Metadata = { title: page.title, description: page.description };

export default function StudentLifePage() {
  return (
    <main id="main">
      <PageHero title={page.title} description={page.description} image={page.image} eyebrow={page.eyebrow} crumbs={[{ label: "Home", href: "/" }, { label: "Student Life" }]} />
      <Blocks blocks={page.blocks} />
    </main>
  );
}
