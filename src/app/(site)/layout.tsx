import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { FirstVisitPopup } from "@/components/layout/first-visit-popup";
import { Logo } from "@/components/layout/logo";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Container } from "@/components/ui/primitives";
import { getActiveAnnouncements, getPublishedProgrammes, getWebsiteSettings } from "@/lib/data/public";
import { resolveGlobalCopy } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [announcements, settings, programmes] = await Promise.all([
    getActiveAnnouncements(),
    getWebsiteSettings(),
    getPublishedProgrammes(),
  ]);

  if (settings.maintenance_mode) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center bg-primary px-6 py-16 text-center text-white">
        <Container className="max-w-lg space-y-6">
          <div className="flex justify-center">
            <Logo light schoolName={settings.school_name} tagline={settings.tagline} logoUrl={settings.logo_url} />
          </div>
          <h1 className="text-3xl text-white md:text-4xl">We&apos;ll Be Right Back</h1>
          <p className="text-white/80">
            {settings.maintenance_message ||
              "Our website is currently undergoing scheduled updates. Please check back shortly or contact our school office."}
          </p>
          <div className="rounded-2xl border border-white/15 bg-white/10 p-5 text-sm text-white/85 space-y-1">
            {settings.phone && <p>Telephone: {settings.phone}</p>}
            {settings.email && <p>Email: {settings.email}</p>}
            {settings.address && <p>{settings.address}</p>}
          </div>
        </Container>
      </div>
    );
  }

  const globalCopy = resolveGlobalCopy(settings.homepage_config);

  return (
    <>
      <AnnouncementBar items={announcements} />
      <SiteHeader settings={settings} programmes={programmes} />
      {children}
      <SiteFooter settings={settings} />
      <FirstVisitPopup
        enabled={globalCopy.welcome_popup_enabled}
        title={globalCopy.welcome_popup_title}
        message={globalCopy.welcome_popup_message}
        buttonLabel={globalCopy.welcome_popup_button}
      />
    </>
  );
}
