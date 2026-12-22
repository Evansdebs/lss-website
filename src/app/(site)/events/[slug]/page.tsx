import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock, MapPin } from "lucide-react";
import { format } from "date-fns";
import { Breadcrumbs, Container, Section } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { getEventBySlug, resolveMediaUrl } from "@/lib/data/public";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const ev = await getEventBySlug(slug);
  return ev ? { title: ev.title, description: ev.summary } : {};
}

export default async function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ev = await getEventBySlug(slug);
  if (!ev) notFound();

  const start = new Date(ev.starts_at);
  const end = ev.ends_at ? new Date(ev.ends_at) : null;
  const time = end ? `${format(start, "h:mm a")} – ${format(end, "h:mm a")}` : format(start, "h:mm a");
  const paragraphs = (ev.description || ev.summary).split(/\r?\n\s*\r?\n/).map((p) => p.trim()).filter(Boolean);
  const cover = resolveMediaUrl(ev.cover_image);

  return (
    <main id="main">
      <div className="bg-primary py-14 text-white md:py-20">
        <Container className="max-w-4xl">
          <Breadcrumbs light items={[{ label: "Home", href: "/" }, { label: "Events", href: "/events" }, { label: ev.title }]} />
          <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-white/80">
            <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4 text-accent" />{format(start, "EEEE, d MMMM yyyy")}</span>
            <span className="inline-flex items-center gap-1.5"><Clock className="size-4 text-accent" />{time}</span>
            {ev.location && <span className="inline-flex items-center gap-1.5"><MapPin className="size-4 text-accent" />{ev.location}</span>}
          </div>
          <h1 className="mt-4 text-3xl text-white md:text-5xl">{ev.title}</h1>
        </Container>
      </div>

      <Section className="bg-white">
        <Container className="max-w-4xl">
          {cover && (
            <SmartImage
              src={cover}
              alt={ev.title}
              fill
              priority
              unoptimized
              sizes="(min-width:1024px) 896px, 100vw"
              applyContainerSizing
              wrapperClassName="aspect-[16/9] rounded-[var(--radius-media)] shadow-[var(--shadow-card)]"
            />
          )}
          <div className="mt-10 space-y-5 whitespace-pre-line text-lg leading-relaxed text-ink">
            {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          </div>
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <Link href="/events" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-accent-600">
              <ArrowLeft className="size-4" /> Back to all events
            </Link>
            <ButtonLink href="/contact" variant="gold">Enquire about this event</ButtonLink>
          </div>
        </Container>
      </Section>
    </main>
  );
}
