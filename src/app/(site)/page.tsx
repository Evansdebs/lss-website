import { Hero } from "@/components/homepage/hero";
import { AdmissionCTA, Facilities, LatestNews, Programmes, Stats, StudentLife, UpcomingEvents, Welcome, WhyChooseUs } from "@/components/homepage/sections";
import { Testimonials } from "@/components/homepage/testimonials";
import { siteConfig } from "@/lib/site-config";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "School",
  name: siteConfig.name,
  url: siteConfig.url,
  description: siteConfig.description,
  address: { "@type": "PostalAddress", addressCountry: "GH", streetAddress: siteConfig.contact.address },
};

export default function HomePage() {
  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero />
      <Welcome />
      <WhyChooseUs />
      <Programmes />
      <Stats />
      <Facilities />
      <StudentLife />
      <LatestNews />
      <UpcomingEvents />
      <Testimonials />
      <AdmissionCTA />
    </main>
  );
}
