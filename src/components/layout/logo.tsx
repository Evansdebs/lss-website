import Link from "next/link";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/lib/site-config";

/** Placeholder crest — replace with the official logo (public/images/logo.svg). */
export function Logo({
  light,
  className,
  schoolName,
  tagline,
  logoUrl,
}: {
  light?: boolean;
  className?: string;
  schoolName?: string;
  tagline?: string;
  logoUrl?: string;
}) {
  const name = schoolName || siteConfig.name;
  const tag = tagline || siteConfig.tagline;
  return (
    <Link href="/" className={cn("group flex items-center gap-3", className)} aria-label={`${name} — home`}>
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt={name} className="size-10 shrink-0 rounded-xl object-cover ring-2 ring-accent/70 md:size-11" />
      ) : (
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary ring-2 ring-accent/70 transition-transform duration-500 group-hover:rotate-[-4deg] md:size-11">
          <svg viewBox="0 0 24 24" className="size-5 text-accent md:size-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M12 3 2 8l10 5 10-5-10-5Z" strokeLinejoin="round" />
            <path d="M6 10.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-5.5" strokeLinejoin="round" />
          </svg>
        </span>
      )}
      <span className="leading-tight">
        <span className={cn("block font-[family-name:var(--font-heading)] text-base font-extrabold tracking-tight md:text-lg", light ? "text-white" : "text-primary")}>
          {name}
        </span>
        <span className={cn("hidden text-[11px] font-medium uppercase tracking-[0.14em] xs:block", light ? "text-white/60" : "text-muted")}>
          {tag}
        </span>
      </span>
    </Link>
  );
}
