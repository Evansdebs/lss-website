"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Menu } from "lucide-react";
import { mainNav, type NavItem } from "@/data/navigation";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import type { PublicProgramme, WebsiteSettings } from "@/lib/data/public";
import { resolveGlobalCopy } from "@/lib/site-content";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";

function isActive(pathname: string, item: NavItem) {
  if (item.href === "/") return pathname === "/";
  if (pathname === item.href || pathname.startsWith(`${item.href}/`)) return true;
  return item.children?.some((c) => pathname === c.href || pathname.startsWith(`${c.href}/`)) ?? false;
}

export function buildNavItems(programmes?: PublicProgramme[]): NavItem[] {
  if (!programmes || programmes.length === 0) return mainNav;
  return mainNav.map((item) => {
    if (item.href !== "/academics" || !item.children) return item;
    const staticSlugs = new Set(["/academics", "/academics/curriculum", "/academics/calendar", "/academics/assessment", "/academics/teaching-learning"]);
    const overview = item.children.filter((c) => c.href === "/academics" || c.href === "/academics/curriculum");
    const resources = item.children.filter((c) => staticSlugs.has(c.href) && c.href !== "/academics" && c.href !== "/academics/curriculum");
    const liveLevels = programmes.map((p) => ({
      label: p.level_name,
      href: `/academics/${p.slug}`,
      description: p.age_range || "Academic programme",
    }));
    return {
      ...item,
      children: [...overview, ...liveLevels, ...resources],
    };
  });
}

export function SiteHeader({
  settings,
  programmes,
}: {
  settings?: WebsiteSettings;
  programmes?: PublicProgramme[];
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const navItems = useMemo(() => buildNavItems(programmes), [programmes]);
  const globalCopy = resolveGlobalCopy(settings?.homepage_config);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  const handlePointerEnter = (e: React.PointerEvent, label: string) => {
    if (e.pointerType !== "mouse") return;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenMenu(label);
  };

  const handlePointerLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenMenu(null), 160);
  };

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 border-b transition-colors duration-300",
          scrolled
            ? "border-line bg-white/95 shadow-[var(--shadow-soft)] backdrop-blur-md"
            : "border-line/60 bg-white",
        )}
      >
        <div
          className={cn(
            "mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 transition-all duration-300 sm:px-6 lg:px-8",
            scrolled ? "h-16" : "h-[4.5rem] lg:h-20",
          )}
        >
          <Logo
            schoolName={settings?.school_name}
            tagline={settings?.tagline}
            logoUrl={settings?.logo_url}
            className="min-w-0 shrink"
          />

          <nav ref={navRef} aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-0.5 xl:gap-1">
              {navItems.map((item, idx) => {
                const active = isActive(pathname, item);
                const open = openMenu === item.label;
                const alignRight = idx >= navItems.length - 3;

                return (
                  <li
                    key={item.label}
                    className="relative"
                    onPointerEnter={(e) => item.children && handlePointerEnter(e, item.label)}
                    onPointerLeave={handlePointerLeave}
                  >
                    {item.children ? (
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-haspopup="true"
                        onClick={() => {
                          if (closeTimer.current) clearTimeout(closeTimer.current);
                          setOpenMenu((prev) => (prev === item.label ? null : item.label));
                        }}
                        className={cn(
                          "group relative flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-2 text-[0.85rem] font-medium transition-colors xl:px-3 xl:text-[0.9rem]",
                          active ? "font-semibold text-primary" : "text-ink/85 hover:text-primary",
                        )}
                      >
                        {item.label}
                        <ChevronDown
                          className={cn("size-3.5 shrink-0 transition-transform duration-200", open && "rotate-180 text-accent-600")}
                          aria-hidden
                        />
                        <Underline active={active} />
                      </button>
                    ) : (
                      <Link
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "group relative block whitespace-nowrap rounded-full px-2.5 py-2 text-[0.85rem] font-medium transition-colors xl:px-3 xl:text-[0.9rem]",
                          active ? "font-semibold text-primary" : "text-ink/85 hover:text-primary",
                        )}
                      >
                        {item.label}
                        <Underline active={active} />
                      </Link>
                    )}

                    {item.children && open && (
                      <div
                        className={cn(
                          "absolute top-full z-50 pt-2.5",
                          alignRight ? "right-0" : "left-0",
                        )}
                      >
                        <ul
                          className={cn(
                            "grid max-h-[75vh] max-w-[calc(100vw-2rem)] gap-1 overflow-y-auto rounded-2xl border border-line bg-white p-3 shadow-[var(--shadow-lift)]",
                            item.children.length > 6 ? "w-[34rem] grid-cols-2" : "w-80",
                          )}
                        >
                          {item.children.map((c) => {
                            const subActive = pathname === c.href;
                            return (
                              <li key={c.href}>
                                <Link
                                  href={c.href}
                                  onClick={() => setOpenMenu(null)}
                                  className={cn(
                                    "group/item block rounded-xl px-3.5 py-2.5 transition-colors hover:bg-bg",
                                    subActive && "bg-accent-100/40",
                                  )}
                                >
                                  <span className="flex items-center gap-2 text-sm font-semibold text-primary">
                                    <span
                                      className={cn(
                                        "size-1.5 shrink-0 rounded-full bg-accent transition-opacity",
                                        subActive ? "opacity-100" : "opacity-0 group-hover/item:opacity-100",
                                      )}
                                      aria-hidden
                                    />
                                    {c.label}
                                  </span>
                                  {c.description && (
                                    <span className="mt-0.5 block text-xs text-muted">{c.description}</span>
                                  )}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <ButtonLink
              href={globalCopy.header_cta_href}
              variant="gold"
              size="sm"
              className="hidden sm:inline-flex"
            >
              {globalCopy.header_cta_label}
            </ButtonLink>
            <button
              type="button"
              id="site-menu-trigger"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-bg/60 px-3.5 text-sm font-semibold text-primary transition hover:border-primary/30 hover:bg-bg lg:hidden"
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
            >
              <Menu className="size-5" />
              <span className="text-xs font-bold uppercase tracking-wider">Menu</span>
            </button>
          </div>
        </div>
      </header>

      {/* Rendered outside <header> so backdrop-blur never traps position:fixed inside the 64px header */}
      <MobileMenu
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        pathname={pathname}
        settings={settings}
        navItems={navItems}
      />
    </>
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
