import type { Metadata } from "next";
import { PageHero } from "@/components/shared/page-hero";
import { Blocks } from "@/components/shared/blocks";
import { admissionsPages } from "@/data/admissions";

const page = admissionsPages[""];

export const metadata: Metadata = { title: page.title, description: page.description };

export default function AdmissionsPage() {
  return (
    <main id="main">
      <PageHero
        title={page.title}
        description={page.description}
        image={page.image}
        eyebrow={page.eyebrow}
        crumbs={[{ label: "Home", href: "/" }, { label: "Admissions" }]}
      />
      <Blocks blocks={page.blocks} />
    </main>
  );
}
