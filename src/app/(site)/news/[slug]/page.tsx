import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { format } from "date-fns";
import { newsArticles } from "@/data/news-events";
import { Badge, Breadcrumbs, Container, SampleBadge, Section } from "@/components/ui/primitives";
import { ShareButtons } from "@/components/news/share-buttons";

export function generateStaticParams() {
  return newsArticles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = newsArticles.find((a) => a.slug === slug);
  return article ? { title: article.title, description: article.excerpt } : {};
}

export default async function NewsArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = newsArticles.find((a) => a.slug === slug);
  if (!article) notFound();

  const related = newsArticles.filter((a) => a.slug !== article.slug).slice(0, 3);

  return (
    <main id="main">
      <div className="bg-primary py-14 text-white md:py-20">
        <Container className="max-w-4xl">
          <Breadcrumbs light items={[{ label: "Home", href: "/" }, { label: "News", href: "/news" }, { label: article.title }]} />
          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-white/75">
            <Badge tone="gold">{article.category}</Badge>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-4" aria-hidden />
              <time dateTime={article.date}>{format(new Date(article.date), "d MMMM yyyy")}</time>
            </span>
            <SampleBadge />
          </div>
          <h1 className="mt-4 text-3xl text-white md:text-5xl">{article.title}</h1>
        </Container>
      </div>

      <Section className="bg-white">
        <Container className="max-w-4xl">
          <div className="relative aspect-[16/9] overflow-hidden rounded-[var(--radius-media)] shadow-[var(--shadow-card)]">
            <Image src={article.image} alt={article.title} fill priority sizes="(min-width:1024px) 896px, 100vw" className="object-cover" />
          </div>

          <div className="mt-10 space-y-5 text-lg leading-relaxed text-ink">
            {article.body.map((p, i) => <p key={i}>{p}</p>)}
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-line pt-6 sm:flex-row sm:items-center">
            <Link href="/news" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-accent-600">
              <ArrowLeft className="size-4" /> Back to all news
            </Link>
            <ShareButtons title={article.title} slug={article.slug} />
          </div>
        </Container>
      </Section>

      {related.length > 0 && (
        <Section className="bg-bg">
          <Container>
            <h2 className="text-2xl">Related articles</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {related.map((r) => (
                <Link key={r.slug} href={`/news/${r.slug}`} className="group overflow-hidden rounded-[var(--radius-card)] border border-line bg-white transition hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image src={r.image} alt={r.title} fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <div className="p-5">
                    <Badge tone="gold">{r.category}</Badge>
                    <h3 className="mt-2 text-lg group-hover:text-accent-600">{r.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </Container>
        </Section>
      )}
    </main>
  );
}
