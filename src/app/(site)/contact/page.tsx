import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { ContactForm } from "@/components/forms/contact-form";
import { Container, Section } from "@/components/ui/primitives";
import { getWebsiteSettings } from "@/lib/data/public";
import { IMAGES } from "@/data/home";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with our school office, book a campus visit, or send an enquiry.",
};

export default async function ContactPage() {
  const settings = await getWebsiteSettings();
  const wa = settings.whatsapp || "";
  const whatsappHref = wa ? `https://wa.me/${wa.replace(/\D/g, "")}` : "https://wa.me/";

  return (
    <main id="main">
      <PageHero
        title="Contact Us"
        description="We are here to answer your questions, arrange campus visits, and support your family."
        image={IMAGES.hero}
        eyebrow="Get in Touch"
        crumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
      />

      <Section>
        <Container className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
              <h2 className="text-2xl">School Office</h2>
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
                  <MessageCircle className="size-4" aria-hidden /> Chat on WhatsApp
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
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
