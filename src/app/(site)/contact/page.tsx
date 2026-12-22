import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { ContactForm } from "@/components/forms/contact-form";
import { Container, Section } from "@/components/ui/primitives";
import { buildPageMetadata, getWebsiteSettings } from "@/lib/data/public";
import { resolveGlobalCopy, resolveSitePage } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getWebsiteSettings();
  const page = resolveSitePage(settings.homepage_config, "/contact")!;
  return buildPageMetadata("/contact", page.title, page.description, page.image);
}

export default async function ContactPage() {
  const settings = await getWebsiteSettings();
  const page = resolveSitePage(settings.homepage_config, "/contact")!;
  const globalCopy = resolveGlobalCopy(settings.homepage_config);
  const wa = settings.whatsapp || "";
  const whatsappHref = wa ? `https://wa.me/${wa.replace(/\D/g, "")}` : "https://wa.me/";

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
        <Container className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
              <h2 className="text-2xl">{globalCopy.contact_office_heading}</h2>
              <address className="mt-6 space-y-5 not-italic text-ink">
                <div className="flex gap-3">
                  <MapPin className="mt-1 size-5 shrink-0 text-accent-600" aria-hidden />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">Address</p>
                    <p className="mt-0.5">{settings.address}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Phone className="mt-1 size-5 shrink-0 text-accent-600" aria-hidden />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">Telephone</p>
                    <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="mt-0.5 block hover:text-accent-600">
                      {settings.phone}
                    </a>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Mail className="mt-1 size-5 shrink-0 text-accent-600" aria-hidden />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">Email</p>
                    <a href={`mailto:${settings.email}`} className="mt-0.5 block hover:text-accent-600">
                      {settings.email}
                    </a>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Clock className="mt-1 size-5 shrink-0 text-accent-600" aria-hidden />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">Office Hours</p>
                    <p className="mt-0.5">{settings.office_hours}</p>
                  </div>
                </div>
              </address>

              {wa && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-7 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  <MessageCircle className="size-4" aria-hidden /> {globalCopy.contact_whatsapp_label}
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm
              heading={globalCopy.contact_form_heading}
              subtitle={globalCopy.contact_form_subtitle}
            />
          </div>
        </Container>
      </Section>

      {settings.map_embed_url && (
        <Section className="bg-white !pt-0">
          <Container>
            <div className="overflow-hidden rounded-[var(--radius-media)] border border-line shadow-[var(--shadow-soft)]">
              <iframe
                title={settings.school_name}
                src={settings.map_embed_url}
                className="h-80 w-full border-0 md:h-96"
                loading="lazy"
              />
            </div>
          </Container>
        </Section>
      )}
    </main>
  );
}
