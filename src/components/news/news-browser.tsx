"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { format } from "date-fns";
import type { NewsCategory, PublicNewsArticle } from "@/lib/data/public";
import { IMAGES } from "@/data/home";
import { Badge } from "@/components/ui/primitives";
import { SmartImage } from "@/components/ui/smart-image";
import { Input } from "@/components/ui/form-controls";
import { cn } from "@/lib/utils";

export function NewsBrowser({
  articles,
  categories,
}: {
  articles: PublicNewsArticle[];
  categories: NewsCategory[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");

  const categoryNames = useMemo(() => {
    const names = new Set<string>(["All"]);
    categories.forEach((c) => names.add(c.name));
    articles.forEach((a) => names.add(a.category_name));
    return Array.from(names);
  }, [categories, articles]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      const catOk = category === "All" || a.category_name === category;
      const qOk =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [articles, query, category]);

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="News categories">
          {categoryNames.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={category === c}
              onClick={() => setCategory(c)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition",
                category === c
                  ? "bg-primary text-white shadow-[var(--shadow-soft)]"
                  : "border border-line bg-white text-muted hover:border-primary/30 hover:text-primary",
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search news…"
            aria-label="Search news articles"
            className="min-h-11 pl-10"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[var(--radius-card)] border border-line bg-white p-12 text-center">
          <p className="font-[family-name:var(--font-heading)] text-lg font-semibold text-primary">
            {articles.length === 0 ? "No news published yet" : "No matching articles"}
          </p>
          <p className="mt-1 text-muted">
            {articles.length === 0
              ? "Check back soon for stories and updates from our school community."
              : "Try a different search term or category."}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((a) => (
            <article
              key={a.slug}
              className="group flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-white transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]"
            >
              <Link href={`/news/${a.slug}`} className="relative block">
                <SmartImage
                  src={a.cover_image || IMAGES.science}
                  alt={a.title}
                  fill
                  sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw"
                  applyContainerSizing
                  wrapperClassName="aspect-[16/10]"
                  className="transition-transform duration-700 group-hover:scale-105"
                />
                {a.is_featured && (
                  <span className="absolute left-4 top-4 rounded-full bg-accent px-3 py-1 text-xs font-bold text-primary shadow">
                    Featured
                  </span>
                )}
              </Link>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                  <Badge tone="gold">{a.category_name}</Badge>
                  <time dateTime={a.published_at}>{format(new Date(a.published_at), "d MMM yyyy")}</time>
                </div>
                <h2 className="mt-3 text-xl">
                  <Link href={`/news/${a.slug}`} className="transition-colors group-hover:text-accent-600">
                    {a.title}
                  </Link>
                </h2>
                <p className="mt-2 flex-1 text-sm text-muted">{a.excerpt}</p>
                <Link
                  href={`/news/${a.slug}`}
                  className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-accent-600"
                >
                  Read article <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
