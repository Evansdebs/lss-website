import Link from "next/link";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { footerLinks } from "@/data/navigation";
import { siteConfig } from "@/lib/site-config";
import type { WebsiteSettings } from "@/lib/data/public";
import { resolveGlobalCopy } from "@/lib/site-content";
import { Container } from "@/components/ui/primitives";
import { Logo } from "./logo";

export function SiteFooter({ settings }: { settings?: WebsiteSettings }) {
  const year = new Date().getFullYear();
  const schoolName = settings?.school_name || siteConfig.name;
  const description = settings?.tagline || siteConfig.description;
  const address = settings?.address || siteConfig.contact.address;
  const phone = settings?.phone || siteConfig.contact.phone;
  const email = settings?.email || siteConfig.contact.email;
  const hours = settings?.office_hours || siteConfig.contact.hours;
  const globalCopy = resolveGlobalCopy(settings?.homepage_config);

  const socialItems = [
    { label: "Facebook", href: settings?.socials?.facebook || siteConfig.socials.facebook, path: "M14 9h3V5h-3c-2.8 0-4 1.8-4 4v2H7v4h3v8h4v-8h3l1-4h-4V9.5c0-.3.2-.5.5-.5Z" },
    { label: "Instagram", href: settings?.socials?.instagram || siteConfig.socials.instagram, path: "M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Zm0 7.4a2.9 2.9 0 1 1 0-5.8 2.9 2.9 0 0 1 0 5.8ZM17 3H7a4 4 0 0 0-4 4v10a4 4 0 0 0 4 4h10a4 4 0 0 0 4-4V7a4 4 0 0 0-4-4Zm2.4 14a2.4 2.4 0 0 1-2.4 2.4H7A2.4 2.4 0 0 1 4.6 17V7A2.4 2.4 0 0 1 7 4.6h10A2.4 2.4 0 0 1 19.4 7v10ZM17.3 5.7a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" },
    { label: "X", href: settings?.socials?.x || siteConfig.socials.x, path: "M17.8 3h3.1l-6.8 7.7 8 10.3h-6.2l-4.9-6.3L5.4 21H2.3l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.3 4.7H5.5l11.2 14.5Z" },
    { label: "YouTube", href: settings?.socials?.youtube || siteConfig.socials.youtube, path: "M22 8.2a3 3 0 0 0-2.1-2.1C18 5.6 12 5.6 12 5.6s-6 0-7.9.5A3 3 0 0 0 2 8.2 31 31 0 0 0 1.6 12a31 31 0 0 0 .4 3.8 3 3 0 0 0 2.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .4-3.8 31 31 0 0 0-.4-3.8ZM10 15.2V8.8l5.2 3.2-5.2 3.2Z" },
  ].filter((s) => s.href && s.href !== "#");

  return (
    <footer className="relative overflow-hidden bg-primary text-white/75">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 size-[32rem] rounded-full bg-accent/5 blur-3xl" />
      <Container className="relative grid gap-12 py-16 md:grid-cols-2 md:py-20 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo light schoolName={schoolName} tagline={settings?.tagline} logoUrl={settings?.logo_url} />
          <p className="mt-6 max-w-sm text-[0.95rem]">{description}</p>
          {socialItems.length > 0 && (
            <ul className="mt-6 flex gap-3">
              {socialItems.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`${schoolName} on ${s.label}`} className="grid size-11 place-items-center rounded-full border border-white/15 transition hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:text-primary">
                    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden><path d={s.path} /></svg>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <FooterCol title="Quick Links" links={footerLinks.quick} className="lg:col-span-2" />
        <FooterCol title="Academics" links={footerLinks.academics} className="lg:col-span-3" />

        <div className="lg:col-span-3">
          <h2 className="font-[family-name:var(--font-heading)] text-sm font-semibold uppercase tracking-[0.16em] text-white">
            Contact
          </h2>
          <address className="mt-5 space-y-4 not-italic text-[0.95rem]">
            <p className="flex gap-3"><MapPin className="mt-1 size-4 shrink-0 text-accent" aria-hidden />{address}</p>
            <a href={`tel:${phone.replace(/\s/g, "")}`} className="flex gap-3 hover:text-white"><Phone className="mt-1 size-4 shrink-0 text-accent" aria-hidden />{phone}</a>
            <a href={`mailto:${email}`} className="flex gap-3 hover:text-white"><Mail className="mt-1 size-4 shrink-0 text-accent" aria-hidden />{email}</a>
            <p className="flex gap-3"><Clock className="mt-1 size-4 shrink-0 text-accent" aria-hidden />{hours}</p>
          </address>
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col items-center justify-between gap-3 py-6 text-sm sm:flex-row">
          <p>© {year} {schoolName}. {globalCopy.footer_copyright_suffix}</p>
          <ul className="flex gap-6">
            <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms & Conditions</Link></li>
          </ul>
        </Container>
      </div>
    </footer>
  );
}

function FooterCol({ title, links, className }: { title: string; links: { label: string; href: string }[]; className?: string }) {
  return (
    <div className={className}>
      <h2 className="font-[family-name:var(--font-heading)] text-sm font-semibold uppercase tracking-[0.16em] text-white">{title}</h2>
      <ul className="mt-5 space-y-3 text-[0.95rem]">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="group inline-flex items-center gap-2 transition-colors hover:text-white">
              <span className="h-px w-0 bg-accent transition-all duration-300 group-hover:w-3" aria-hidden />
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
