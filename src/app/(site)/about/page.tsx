import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/shared/page-hero";
import { Blocks } from "@/components/shared/blocks";
import { Container, Section, SectionHeading } from "@/components/ui/primitives";
import { aboutPages } from "@/data/about";
import { getPublishedStaff, getWebsiteSettings } from "@/lib/data/public";

export const dynamic = "force-dynamic";

const page = aboutPages[""];

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
};

export default async function AboutPage() {
  const [settings, staff] = await Promise.all([
    getWebsiteSettings(),
    getPublishedStaff(),
  ]);
  const info = settings.school_info;
  const hasInfo = Boolean(info.mission || info.vision || info.history || (info.core_values?.length ?? 0) > 0);

  return (
    <main id="main">
      <PageHero
        title={page.title}
        description={page.description}
        image={page.image}
        eyebrow={page.eyebrow}
        crumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}
      />

      {hasInfo && (
        <Section className="bg-white">
          <Container className="space-y-12">
            {(info.mission || info.vision) && (
              <div className="grid gap-6 md:grid-cols-2">
                {info.mission && (
                  <div className="rounded-[var(--radius-card)] border border-line bg-bg/50 p-7">
                    <h2 className="text-xl text-primary">Our Mission</h2>
                    <p className="mt-3 text-muted">{info.mission}</p>
                  </div>
                )}
                {info.vision && (
                  <div className="rounded-[var(--radius-card)] border border-line bg-bg/50 p-7">
                    <h2 className="text-xl text-primary">Our Vision</h2>
                    <p className="mt-3 text-muted">{info.vision}</p>
                  </div>
                )}
              </div>
            )}

            {info.history && (
              <div className="max-w-3xl">
                <h2 className="text-2xl text-primary">Our Story</h2>
                <p className="mt-3 whitespace-pre-wrap text-muted leading-relaxed">{info.history}</p>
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

      {staff.length > 0 && (
        <Section>
          <Container>
            <SectionHeading eyebrow="Our Team" title="Leadership & Teaching Staff" />
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {staff.map((m) => (
                <article key={m.id} className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]">
                  {m.photo_url && (
                    <div className="relative aspect-[4/3] bg-bg">
                      <Image src={m.photo_url} alt={m.full_name} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover" />
                    </div>
                  )}
                  <div className="p-6">
                    <h3 className="text-lg font-bold text-primary">{m.full_name}</h3>
                    <p className="text-sm font-medium text-accent-600">{m.position}</p>
                    {m.department && <p className="mt-0.5 text-xs text-muted">{m.department}</p>}
                    {m.bio && <p className="mt-3 text-sm text-muted">{m.bio}</p>}
                  </div>
                </article>
              ))}
            </div>
          </Container>
        </Section>
      )}

      <Blocks blocks={page.blocks} />
    </main>
  );
}
