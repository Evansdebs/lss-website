import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { sampleAnnouncements } from "@/data/navigation";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AnnouncementBar items={sampleAnnouncements} />
      <SiteHeader />
      {children}
      <SiteFooter />
    </>
  );
}
