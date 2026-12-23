import Link from "next/link";
import { parseImageStyle } from "@/lib/image-style";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/lib/site-config";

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
  const parsed = parseImageStyle(logoUrl);

  return (
    <Link href="/" className={cn("group flex items-center gap-3", className)} aria-label={`${name} — home`}>
      {parsed.src ? (
        <span
          className={cn(
            "relative shrink-0 overflow-hidden",
            parsed.fit === "contain" ? "rounded-lg" : "rounded-xl ring-2 ring-accent/70",
            parsed.heightPx === 0 && (parsed.fit === "contain" ? "h-10 md:h-11" : "size-10 md:size-11"),
          )}
          style={
            parsed.heightPx > 0
              ? {
                  height: `${parsed.heightPx}px`,
                  width: parsed.fit === "contain" ? "auto" : `${parsed.heightPx}px`,
                }
              : undefined
          }
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={parsed.src}
            alt={name}
            className={cn(
              "h-full",
              parsed.fit === "contain" ? "w-auto object-contain" : "w-full object-cover",
            )}
            style={{
              objectFit: parsed.fit,
              objectPosition: `${parsed.posX}% ${parsed.posY}%`,
              transform: parsed.zoom !== 100 ? `scale(${parsed.zoom / 100})` : undefined,
              transformOrigin: `${parsed.posX}% ${parsed.posY}%`,
            }}
          />
        </span>
      ) : (
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary ring-2 ring-accent/70 transition-transform duration-500 group-hover:rotate-[-4deg] md:size-11">
          <svg viewBox="0 0 24 24" className="size-5 text-accent md:size-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M12 3 2 8l10 5 10-5-10-5Z" strokeLinejoin="round" />
            <path d="M6 10.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-5.5" strokeLinejoin="round" />
          </svg>
        </span>
      )}
      <span className="min-w-0 leading-tight">
        <span className={cn("block truncate font-[family-name:var(--font-heading)] text-base font-extrabold tracking-tight md:text-lg", light ? "text-white" : "text-primary")}>
          {name}
        </span>
        <span className={cn("hidden truncate text-[11px] font-medium uppercase tracking-[0.14em] sm:block", light ? "text-white/60" : "text-muted")}>
          {tag}
        </span>
      </span>
    </Link>
  );
}
