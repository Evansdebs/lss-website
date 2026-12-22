import type { Metadata } from "next";
import { PageHero } from "@/components/shared/page-hero";
import { Blocks } from "@/components/shared/blocks";
import { Container, Section } from "@/components/ui/primitives";
import { buildPageMetadata, getWebsiteSettings } from "@/lib/data/public";
import { resolveSitePage } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getWebsiteSettings();
  const page = resolveSitePage(settings.homepage_config, "/about")!;
  return buildPageMetadata("/about", page.title, page.description, page.image);
}

export default async function AboutPage() {
  const settings = await getWebsiteSettings();
  const page = resolveSitePage(settings.homepage_config, "/about")!;
  const info = settings.school_info;
  const hasInfo = Boolean(info.mission || info.vision || info.history || (info.core_values?.length ?? 0) > 0);
  const hasCustomPage = Boolean((settings.homepage_config?.site_pages as Record<string, unknown> | undefined)?.["/about"]);

  const blocks = hasInfo && info.history && !hasCustomPage
    ? page.blocks.filter((_, idx) => idx !== 0)
    : page.blocks;

  return (
    <main id="main">
      <PageHero
        title={page.title}
        description={page.description}
        image={page.image}
        eyebrow={page.eyebrow}
        crumbs={[{ label: "Home", href: "/" }, { label: page.title }]}
      />

      {hasInfo && (
        <Section className="bg-white">
          <Container className="space-y-12">
            {(info.mission || info.vision) && (
              <div className="grid gap-6 md:grid-cols-2">
                {info.mission && (
                  <div className="rounded-[var(--radius-card)] border border-line bg-bg/50 p-7">
                    <h2 className="text-xl text-primary">Our Mission</h2>
                    <p className="mt-3 whitespace-pre-line text-muted">{info.mission}</p>
                  </div>
                )}
                {info.vision && (
                  <div className="rounded-[var(--radius-card)] border border-line bg-bg/50 p-7">
                    <h2 className="text-xl text-primary">Our Vision</h2>
                    <p className="mt-3 whitespace-pre-line text-muted">{info.vision}</p>
                  </div>
                )}
              </div>
            )}

            {info.history && (
              <div className="max-w-3xl">
                <h2 className="text-2xl text-primary">Our Story</h2>
                <p className="mt-3 whitespace-pre-wrap leading-relaxed text-muted">{info.history}</p>
              </div>
            )}

            {info.core_values && info.core_values.length > 0 && (
              <div>
                <h2 className="text-2xl text-primary">Core Values</h2>
                <ul className="mt-4 flex flex-wrap gap-3">
                  {info.core_values.map((v) => (
                    <li key={v} className="rounded-full border border-accent/40 bg-accent-100/40 px-4 py-2 text-sm font-semibold text-primary">
                      {v}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Container>
        </Section>
      )}

      <Blocks blocks={blocks} />
    </main>
  );
}
