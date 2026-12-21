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

  const hc = settings.homepage_config ?? {};
  const show = (k: string) => hc[k] !== false;

  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero config={hc} schoolName={settings.school_name} />
      {show("show_welcome") && <Welcome settings={settings} />}
      {show("show_why_choose_us") && <WhyChooseUs />}
      {show("show_programmes") && <Programmes liveProgrammes={programmes} />}
      {show("show_stats") && <Stats stats={settings.stats} />}
      {show("show_facilities") && <Facilities />}
      {show("show_student_life") && <StudentLife />}
      {show("show_news") && <LatestNews articles={news} />}
      {show("show_events") && <UpcomingEvents events={upcoming} />}
      {show("show_cta") && <AdmissionCTA image={hc.cta_image as string | undefined} />}
    </main>
  );
}
