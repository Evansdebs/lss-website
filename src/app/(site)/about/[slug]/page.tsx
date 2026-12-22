import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/shared/page-hero";
import { Blocks, type Block } from "@/components/shared/blocks";
import { Container, Eyebrow, Section, SectionHeading } from "@/components/ui/primitives";
import { buildPageMetadata, getWebsiteSettings } from "@/lib/data/public";
import { resolveSitePage } from "@/lib/site-content";
import { IMAGES } from "@/data/home";

export const dynamic = "force-dynamic";

const REMOVED_ABOUT_SLUGS = new Set(["leadership", "staff"]);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  if (REMOVED_ABOUT_SLUGS.has(slug)) return {};
  const route = `/about/${slug}`;
  const settings = await getWebsiteSettings();
  const page = resolveSitePage(settings.homepage_config, route);
  if (!page) return {};
  return buildPageMetadata(route, page.title, page.description, page.image);
}

export default async function AboutSubPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (REMOVED_ABOUT_SLUGS.has(slug)) notFound();

  const route = `/about/${slug}`;
  const settings = await getWebsiteSettings();
  const page = resolveSitePage(settings.homepage_config, route);
  if (!page) notFound();

  const info = settings.school_info;
  const hasCustomPage = Boolean((settings.homepage_config?.site_pages as Record<string, unknown> | undefined)?.[route]);

  let blocks: Block[] = page.blocks;

  if (slug === "mission-vision" && !hasCustomPage && (info.mission || info.vision)) {
    blocks = page.blocks.map((b) =>
      b.type === "cards"
        ? {
            ...b,
            items: [
              {
                title: "Our Mission",
                text: info.mission || b.items[0]?.text || "",
                icon: "Target",
              },
              {
                title: "Our Vision",
                text: info.vision || b.items[1]?.text || "",
                icon: "Compass",
              },
            ],
          }
        : b,
    );
  }

  if (slug === "headteacher-message" && !hasCustomPage && (info.headteacher_message || info.headteacher_name || info.headteacher_photo)) {
    const paragraphs = (info.headteacher_message || "")
      .split(/\r?\n\s*\r?\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    blocks = [
      {
        type: "split",
        eyebrow: info.headteacher_title || "Headteacher",
        heading: info.headteacher_name ? `A message from ${info.headteacher_name}` : "Welcome to our school community",
        image: info.headteacher_photo || IMAGES.learning,
        imageAlt: info.headteacher_name || "Headteacher",
        body:
          paragraphs.length > 0
            ? [...paragraphs, info.headteacher_name ? `— ${info.headteacher_name}, ${info.headteacher_title || "Headteacher"}` : ""].filter(Boolean)
            : (page.blocks[0]?.type === "split" ? page.blocks[0].body : []),
      },
    ];
  }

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

      {slug === "history" && info.history && (
        <Section className="bg-white">
          <Container className="max-w-3xl">
            <Eyebrow>Our Story</Eyebrow>
            <h2 className="mt-3 text-2xl text-primary md:text-3xl">History of {settings.school_name}</h2>
            <p className="mt-5 whitespace-pre-wrap text-lg leading-relaxed text-muted">{info.history}</p>
          </Container>
        </Section>
      )}

      {slug === "core-values" && info.core_values && info.core_values.length > 0 && !hasCustomPage && (
        <Section className="bg-white">
          <Container>
            <SectionHeading eyebrow="What Guides Us" title="Our Core Values" />
            <div className="mt-8 flex flex-wrap gap-3">
              {info.core_values.map((val) => (
                <span
                  key={val}
                  className="rounded-2xl border border-accent/40 bg-accent-100/50 px-5 py-3 font-[family-name:var(--font-heading)] text-base font-bold text-primary"
                >
                  {val}
                </span>
              ))}
            </div>
          </Container>
        </Section>
      )}

      <Blocks blocks={blocks} />
    </main>
  );
}
