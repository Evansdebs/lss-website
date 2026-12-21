import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { getActiveAnnouncements, getWebsiteSettings } from "@/lib/data/public";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [announcements, settings] = await Promise.all([
    getActiveAnnouncements(),
    getWebsiteSettings(),
  ]);

  return (
    <>
      <AnnouncementBar items={announcements} />
      <SiteHeader settings={settings} />
      {children}
      <SiteFooter settings={settings} />
    </>
  );
}
