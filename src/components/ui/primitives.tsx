import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Container({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8", className)} {...p} />;
}

export function Section({ className, ...p }: React.HTMLAttributes<HTMLElement>) {
  return <section className={cn("py-16 md:py-24 lg:py-28", className)} {...p} />;
}

export function Eyebrow({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em]", light ? "text-accent" : "text-accent-600")}>
      <span className="h-px w-8 bg-current" aria-hidden />
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow, title, description, align = "left", light,
}: { eyebrow?: string; title: string; description?: string; align?: "left" | "center"; light?: boolean }) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
      <h2 className={cn("mt-4", light && "text-white")}>{title}</h2>
      {description && <p className={cn("mt-4 text-lg", light ? "text-white/75" : "text-muted")}>{description}</p>}
    </div>
  );
}

export function Card({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-[var(--shadow-soft)] transition-all duration-500 ease-[var(--ease-premium)] hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]",
        className,
      )}
      {...p}
    />
  );
}

export function Badge({ children, tone = "navy", className }: { children: React.ReactNode; tone?: "navy" | "gold" | "muted"; className?: string }) {
  const tones = { navy: "bg-primary/8 text-primary", gold: "bg-accent-100 text-primary", muted: "bg-slate-100 text-muted" };
  return <span className={cn("inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold", tones[tone], className)}>{children}</span>;
}

/** Visible marker for placeholder content until real school data is supplied. */
export function SampleBadge({ className }: { className?: string }) {
  return (
    <span title="Sample content — replace with official school information" className={cn("inline-flex items-center rounded-full border border-dashed border-accent-600/60 bg-accent-100/60 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary", className)}>
      Sample
    </span>
  );
}

export function Breadcrumbs({ items, light }: { items: { label: string; href?: string }[]; light?: boolean }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={cn("flex flex-wrap items-center gap-1 text-sm", light ? "text-white/70" : "text-muted")}>
        {items.map((it, i) => (
          <li key={it.label} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3.5" aria-hidden />}
            {it.href ? (
              <Link href={it.href} className={cn("hover:underline", light ? "hover:text-white" : "hover:text-primary")}>{it.label}</Link>
            ) : (
              <span aria-current="page" className={light ? "text-white" : "text-primary"}>{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-slate-200/70", className)} aria-hidden />;
}
