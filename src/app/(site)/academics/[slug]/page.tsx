import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { CalendarDays } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { Blocks, type Block } from "@/components/shared/blocks";
import { Badge, Container, Section, SectionHeading } from "@/components/ui/primitives";
import {
  buildPageMetadata,
  getProgrammeBySlug,
  getPublishedCalendarItems,
  getWebsiteSettings,
} from "@/lib/data/public";
import { resolveProgrammeImages, resolveSitePage } from "@/lib/site-content";
import { IMAGES } from "@/data/home";

export const dynamic = "force-dynamic";

const CALENDAR_LABELS: Record<string, string> = {
  term: "Term Date",
  exam: "Examination",
  pta: "PTA Meeting",
  holiday: "Holiday",
  activity: "School Activity",
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const route = `/academics/${slug}`;
  const [settings, programme] = await Promise.all([getWebsiteSettings(), getProgrammeBySlug(slug)]);
  const page = resolveSitePage(settings.homepage_config, route);
  const progImg = resolveProgrammeImages(settings.homepage_config)[slug];
  const title = programme?.level_name || page?.title;
  if (!title) return {};
  return buildPageMetadata(route, title, programme?.overview || page?.description, progImg || page?.image);
}

export default async function AcademicsSubPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const route = `/academics/${slug}`;

  const [settings, programme, calendarItems] = await Promise.all([
    getWebsiteSettings(),
    getProgrammeBySlug(slug),
    slug === "calendar" ? getPublishedCalendarItems() : Promise.resolve([]),
  ]);

  const page = resolveSitePage(settings.homepage_config, route);
  if (!page && !programme) notFound();

  const progImages = resolveProgrammeImages(settings.homepage_config);
  const heroTitle = programme?.level_name || page?.title || "Academics";
  const heroEyebrow = programme?.age_range || page?.eyebrow;
  const heroDescription = programme ? programme.overview.split("\n")[0] : page?.description;
  const heroImage = progImages[slug] || page?.image || IMAGES.studying;

  let blocks: Block[] = page?.blocks ?? [];

  if (programme) {
    const overviewParas = programme.overview
      .split(/\r?\n\s*\r?\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (blocks.length > 0) {
      // Merge live programme fields into the page's template blocks
      blocks = blocks.map((b) => {
        if (b.type === "split" && b.eyebrow === "Overview") {
          return {
            ...b,
            heading: `About our ${programme.level_name}`,
            body: overviewParas.length > 0 ? overviewParas : [programme.overview],
            image: progImages[slug] || b.image,
          };
        }
        if (b.type === "list" && b.eyebrow === "Curriculum" && programme.subjects.length > 0) {
          return { ...b, items: programme.subjects };
        }
        if (b.type === "list" && b.eyebrow === "Learning Objectives" && programme.objectives.length > 0) {
          return { ...b, items: programme.objectives };
        }
        return b;
      });
    } else {
      // Brand new programme slug added via Admin Portal!
      blocks = [
        {
          type: "split",
          eyebrow: "Overview",
          heading: `About our ${programme.level_name}`,
          body: overviewParas.length > 0 ? overviewParas : [programme.overview],
          image: heroImage,
          imageAlt: programme.level_name,
        },
        ...(programme.subjects.length > 0
          ? [{ type: "list" as const, eyebrow: "Curriculum", heading: "Subjects & learning areas", items: programme.subjects }]
          : []),
        ...(programme.objectives.length > 0
          ? [{ type: "list" as const, eyebrow: "Learning Objectives", heading: "What learners achieve", items: programme.objectives }]
          : []),
        {
          type: "cta",
          heading: "Ready to join us?",
          text: "Applications are open. Start your child's application online today.",
        },
      ];
    }
  }

  return (
    <main id="main">
      <PageHero
        title={heroTitle}
        description={heroDescription}
        image={heroImage}
        eyebrow={heroEyebrow}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Academics", href: "/academics" },
          { label: heroTitle },
        ]}
      />

      {slug === "calendar" && (
        <Section className="bg-white">
          <Container>
            <SectionHeading
              eyebrow="Schedule"
              title="Key Academic Dates"
              description="Term dates, examinations, PTA meetings, holidays, and school activities."
            />
            {calendarItems.length === 0 ? (
              <p className="mt-8 rounded-2xl border border-line bg-bg/50 p-8 text-center text-muted">
                No calendar dates have been published for this term yet. Please check back soon or contact the school office.
              </p>
            ) : (
              <div className="mt-10 overflow-x-auto rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]">
                <table className="w-full min-w-[40rem] text-left text-sm">
                  <thead className="bg-primary text-white">
                    <tr>
                      <th className="px-5 py-4 font-semibold">Date(s)</th>
                      <th className="px-5 py-4 font-semibold">Event / Period</th>
                      <th className="px-5 py-4 font-semibold">Category</th>
                      <th className="px-5 py-4 font-semibold">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {calendarItems.map((item) => {
                      const startStr = format(new Date(item.starts_at), "d MMM yyyy");
                      const endStr = item.ends_at ? format(new Date(item.ends_at), "d MMM yyyy") : null;
                      return (
                        <tr key={item.id} className="even:bg-bg/50">
                          <td className="whitespace-nowrap px-5 py-4 font-semibold text-primary">
                            <span className="inline-flex items-center gap-2">
                              <CalendarDays className="size-4 text-accent-600" aria-hidden />
                              {endStr && endStr !== startStr ? `${startStr} – ${endStr}` : startStr}
                            </span>
                          </td>
                          <td className="px-5 py-4 font-semibold text-primary">{item.title}</td>
                          <td className="px-5 py-4">
                            <Badge tone="gold">{CALENDAR_LABELS[item.category] ?? item.category}</Badge>
                          </td>
                          <td className="px-5 py-4 text-muted">{item.description || "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Container>
        </Section>
      )}

      <Blocks blocks={blocks} />
    </main>
  );
}
