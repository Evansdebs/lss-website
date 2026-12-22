import type { Metadata } from "next";
import { PageHero } from "@/components/shared/page-hero";
import { EventsBrowser } from "@/components/events/events-browser";
import { Container, Section } from "@/components/ui/primitives";
import { buildPageMetadata, getPublishedEvents, getWebsiteSettings } from "@/lib/data/public";
import { resolveSitePage } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getWebsiteSettings();
  const page = resolveSitePage(settings.homepage_config, "/events")!;
  return buildPageMetadata("/events", page.title, page.description, page.image);
}

export default async function EventsPage() {
  const [settings, events] = await Promise.all([getWebsiteSettings(), getPublishedEvents()]);
  const page = resolveSitePage(settings.homepage_config, "/events")!;

  return (
    <main id="main">
      <PageHero
        title={page.title}
        description={page.description}
        image={page.image}
        eyebrow={page.eyebrow}
        crumbs={[{ label: "Home", href: "/" }, { label: page.title }]}
      />
      <Section>
        <Container>
          <EventsBrowser events={events} />
        </Container>
      </Section>
    </main>
  );
}
