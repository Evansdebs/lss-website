import type { Metadata } from "next";
import { PageHero } from "@/components/shared/page-hero";
import { EventsBrowser } from "@/components/events/events-browser";
import { Container, Section } from "@/components/ui/primitives";
import { IMAGES } from "@/data/home";
import { getPublishedEvents } from "@/lib/data/public";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Events",
  description: "Upcoming and past school events, open days, and celebrations.",
};

export default async function EventsPage() {
  const events = await getPublishedEvents();
  return (
    <main id="main">
      <PageHero
        title="School Events"
        description="Upcoming celebrations, open days, parent conferences, and key dates for your calendar."
        image={IMAGES.group}
        eyebrow="Calendar"
        crumbs={[{ label: "Home", href: "/" }, { label: "Events" }]}
      />
      <Section>
        <Container>
          <EventsBrowser events={events} />
        </Container>
      </Section>
    </main>
  );
}
