"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Menu } from "lucide-react";
import { mainNav, type NavItem } from "@/data/navigation";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import type { WebsiteSettings } from "@/lib/data/public";
import { resolveGlobalCopy } from "@/lib/site-content";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";

function isActive(pathname: string, item: NavItem) {
  if (item.href === "/") return pathname === "/";
  if (pathname.startsWith(item.href)) return true;
  return item.children?.some((c) => pathname.startsWith(c.href)) ?? false;
}

export function SiteHeader({ settings }: { settings?: WebsiteSettings }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setOpenMenu(null); setMobileOpen(false); }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenMenu(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const enter = (label: string) => { if (closeTimer.current) clearTimeout(closeTimer.current); setOpenMenu(label); };
  const leave = () => { closeTimer.current = setTimeout(() => setOpenMenu(null), 140); };
  const globalCopy = resolveGlobalCopy(settings?.homepage_config);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-all duration-500 ease-[var(--ease-premium)]",
        scrolled ? "border-line bg-white/85 shadow-[var(--shadow-soft)] backdrop-blur-xl" : "border-transparent bg-white",
      )}
    >
      <div className={cn("mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 transition-all duration-500 sm:px-6 lg:px-8", scrolled ? "h-16" : "h-[4.5rem] lg:h-20")}>
        <Logo schoolName={settings?.school_name} tagline={settings?.tagline} logoUrl={settings?.logo_url} />

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => {
              const active = isActive(pathname, item);
              const open = openMenu === item.label;
              return (
                <li key={item.label} className="relative" onMouseEnter={() => item.children && enter(item.label)} onMouseLeave={leave}>
                  {item.children ? (
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-haspopup="true"
                      onClick={() => setOpenMenu(open ? null : item.label)}
                      className={cn("group relative flex items-center gap-1 rounded-full px-3 py-2 text-[0.9rem] font-medium transition-colors", active ? "text-primary" : "text-ink/80 hover:text-primary")}
                    >
                      {item.label}
                      <ChevronDown className={cn("size-3.5 transition-transform duration-300", open && "rotate-180")} aria-hidden />
                      <Underline active={active} />
                    </button>
                  ) : (
                    <Link href={item.href} aria-current={active ? "page" : undefined} className={cn("group relative block rounded-full px-3 py-2 text-[0.9rem] font-medium transition-colors", active ? "text-primary" : "text-ink/80 hover:text-primary")}>
                      {item.label}
                      <Underline active={active} />
                    </Link>
                  )}

                  <AnimatePresence>
                    {item.children && open && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3"
                      >
                        <ul className={cn("grid gap-1 rounded-2xl border border-line bg-white p-3 shadow-[var(--shadow-lift)]", item.children.length > 6 ? "w-[34rem] grid-cols-2" : "w-80")}>
                          {item.children.map((c) => (
                            <li key={c.href}>
                              <Link href={c.href} className="group/item block rounded-xl px-4 py-3 transition-colors hover:bg-bg">
                                <span className="flex items-center gap-2 text-sm font-semibold text-primary">
                                  <span className="h-1.5 w-1.5 rounded-full bg-accent opacity-0 transition-opacity group-hover/item:opacity-100" aria-hidden />
                                  {c.label}
                                </span>
                                {c.description && <span className="mt-0.5 block text-xs text-muted">{c.description}</span>}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ButtonLink href={globalCopy.header_cta_href} variant="gold" size="sm" className="hidden sm:inline-flex">{globalCopy.header_cta_label}</ButtonLink>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="grid size-11 place-items-center rounded-full border border-line text-primary transition hover:bg-bg xl:hidden"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
          >
            <Menu className="size-5" />
          </button>
        </div>
      </div>
      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} pathname={pathname} settings={settings} />
    </header>
  );
}

function Underline({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute inset-x-3 -bottom-0.5 h-0.5 origin-left rounded-full bg-accent transition-transform duration-300 ease-[var(--ease-premium)]",
        active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
      )}
    />
  );
}
