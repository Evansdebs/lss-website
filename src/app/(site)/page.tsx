import { Hero } from "@/components/homepage/hero";
import { AdmissionCTA, Facilities, LatestNews, Programmes, Stats, StudentLife, UpcomingEvents, Welcome, WhyChooseUs } from "@/components/homepage/sections";
import { siteConfig } from "@/lib/site-config";
import {
  getPublishedEvents,
  getPublishedNews,
  getPublishedProgrammes,
  getWebsiteSettings,
} from "@/lib/data/public";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, news, events, programmes] = await Promise.all([
    getWebsiteSettings(),
    getPublishedNews(3),
    getPublishedEvents(),
    getPublishedProgrammes(),
  ]);

  const now = Date.now();
  const upcoming = events.filter((e) => new Date(e.ends_at ?? e.starts_at).getTime() >= now).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "School",
    name: settings.school_name || siteConfig.name,
    url: siteConfig.url,
    description: settings.tagline || siteConfig.description,
    address: { "@type": "PostalAddress", addressCountry: "GH", streetAddress: settings.address },
  };

  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero />
      <Welcome settings={settings} />
      <WhyChooseUs />
      <Programmes liveProgrammes={programmes} />
      <Stats stats={settings.stats} />
      <Facilities />
      <StudentLife />
      <LatestNews articles={news} />
      <UpcomingEvents events={upcoming} />
      <AdmissionCTA />
    </main>
  );
}
