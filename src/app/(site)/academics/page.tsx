import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { Blocks } from "@/components/shared/blocks";
import { Badge, Container, Section, SectionHeading } from "@/components/ui/primitives";
import {
  buildPageMetadata,
  getPublicDownloads,
  getPublishedProgrammes,
  getWebsiteSettings,
} from "@/lib/data/public";
import { resolveSitePage } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getWebsiteSettings();
  const page = resolveSitePage(settings.homepage_config, "/academics")!;
  return buildPageMetadata("/academics", page.title, page.description, page.image);
}

export default async function AcademicsPage() {
  const [settings, programmes, downloads] = await Promise.all([
    getWebsiteSettings(),
    getPublishedProgrammes(),
    getPublicDownloads(),
  ]);
  const page = resolveSitePage(settings.homepage_config, "/academics")!;

  return (
    <main id="main">
      <PageHero
        title={page.title}
        description={page.description}
        image={page.image}
        eyebrow={page.eyebrow}
        crumbs={[{ label: "Home", href: "/" }, { label: page.title }]}
      />

      {programmes.length > 0 && (
        <Section className="bg-white">
          <Container>
            <SectionHeading eyebrow="Programmes" title="Academic Levels" />
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {programmes.map((p) => (
                <article key={p.id} className="flex flex-col rounded-[var(--radius-card)] border border-line bg-bg/40 p-6">
                  {p.age_range && <Badge tone="gold" className="self-start">{p.age_range}</Badge>}
                  <h3 className="mt-3 text-xl font-bold text-primary">{p.level_name}</h3>
                  <p className="mt-2 flex-1 text-sm text-muted">{p.overview}</p>
                  {p.subjects.length > 0 && (
                    <p className="mt-4 text-xs text-muted">
                      <strong>Subjects:</strong> {p.subjects.slice(0, 6).join(", ")}
                      {p.subjects.length > 6 ? "…" : ""}
                    </p>
                  )}
                  <Link href={`/academics/${p.slug}`} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-accent-600">
                    Explore level <ArrowRight className="size-3.5" />
                  </Link>
                </article>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {downloads.length > 0 && (
        <Section>
          <Container>
            <SectionHeading eyebrow="Resources" title="Academic & Admissions Downloads" />
            <ul className="mt-8 grid gap-4 md:grid-cols-2">
              {downloads.map((d) => (
                <li key={d.id}>
                  <a
                    href={d.file_path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-4 rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-[var(--shadow-soft)] transition hover:border-primary/30 hover:shadow-[var(--shadow-card)]"
                  >
                    <div>
                      <p className="font-semibold text-primary">{d.title}</p>
                      <p className="text-xs text-muted">{d.category}</p>
                    </div>
                    <Download className="size-5 shrink-0 text-accent-600" />
                  </a>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      )}

      <Blocks blocks={page.blocks} />
    </main>
  );
}
