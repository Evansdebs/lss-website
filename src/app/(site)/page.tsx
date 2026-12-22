import type { Metadata } from "next";
import { Hero } from "@/components/homepage/hero";
import {
  AdmissionCTA, Facilities, LatestNews, Programmes, Stats,
  StudentLife, TestimonialsSection, UpcomingEvents, Welcome, WhyChooseUs,
} from "@/components/homepage/sections";
import { siteConfig } from "@/lib/site-config";
import {
  buildPageMetadata,
  getPublishedEvents,
  getPublishedNews,
  getPublishedProgrammes,
  getPublishedTestimonials,
  getWebsiteSettings,
} from "@/lib/data/public";
import { resolveHomepageConfig } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getWebsiteSettings();
  return buildPageMetadata("/", settings.school_name || siteConfig.name, settings.tagline || siteConfig.description);
}

export default async function HomePage() {
  const [settings, news, events, programmes, testimonials] = await Promise.all([
    getWebsiteSettings(),
    getPublishedNews(3),
    getPublishedEvents(),
    getPublishedProgrammes(),
    getPublishedTestimonials(),
  ]);

  const now = Date.now();
  const upcoming = events.filter((e) => new Date(e.ends_at ?? e.starts_at).getTime() >= now).slice(0, 3);
  const hc = resolveHomepageConfig(settings.homepage_config);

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
      <Hero config={settings.homepage_config} schoolName={settings.school_name} />
      {hc.show_welcome && <Welcome settings={settings} />}
      {hc.show_why_choose_us && <WhyChooseUs config={hc} />}
      {hc.show_programmes && (
        <Programmes liveProgrammes={programmes} config={hc} rawHomepageConfig={settings.homepage_config} />
      )}
      {hc.show_stats && <Stats stats={settings.stats} />}
      {hc.show_facilities && <Facilities config={hc} />}
      {hc.show_student_life && <StudentLife config={hc} />}
      {hc.show_news && <LatestNews articles={news} config={hc} />}
      {hc.show_events && <UpcomingEvents events={upcoming} config={hc} />}
      {hc.show_testimonials && <TestimonialsSection testimonials={testimonials} config={hc} />}
      {hc.show_cta && <AdmissionCTA config={hc} />}
    </main>
  );
}
