"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Mail, Phone, X } from "lucide-react";
import { mainNav, type NavItem } from "@/data/navigation";
import { siteConfig } from "@/lib/site-config";
import type { WebsiteSettings } from "@/lib/data/public";
import { resolveGlobalCopy } from "@/lib/site-content";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import { Logo } from "./logo";

export function MobileMenu({
  open,
  onClose,
  pathname,
  settings,
  navItems = mainNav,
}: {
  open: boolean;
  onClose: () => void;
  pathname: string;
  settings?: WebsiteSettings;
  navItems?: NavItem[];
}) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const phone = settings?.phone || siteConfig.contact.phone;
  const email = settings?.email || siteConfig.contact.email;
  const globalCopy = resolveGlobalCopy(settings?.homepage_config);

  // Auto-expand the active section whenever the menu opens
  useEffect(() => {
    if (!open) return;
    const activeParent = navItems.find(
      (it) => it.children?.some((c) => pathname === c.href || (c.href !== "/" && pathname.startsWith(`${c.href}/`))),
    );
    setExpanded(activeParent?.label ?? null);
  }, [open, pathname, navItems]);

  // Lock body scroll & trap Escape / Tab focus when open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const panel = panelRef.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel) {
        const f = panel.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
        if (f.length === 0) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] lg:hidden">
      <div
        className="fixed inset-0 bg-primary-900/55 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div
        id="mobile-menu"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation menu"
        className="fixed inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-2xl"
      >
        <div className="flex h-[4.5rem] shrink-0 items-center justify-between gap-3 border-b border-line px-5">
          <Logo
            schoolName={settings?.school_name}
            tagline={settings?.tagline}
            logoUrl={settings?.logo_url}
            className="min-w-0 flex-1"
          />
          <button
            type="button"
            onClick={onClose}
            className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-primary hover:bg-bg"
            aria-label="Close menu"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const isOpen = expanded === item.label;
              const isCurrentTop =
                item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <li key={item.label}>
                  {item.children ? (
                    <div>
                      <button
                        type="button"
                        onClick={() => setExpanded(isOpen ? null : item.label)}
                        aria-expanded={isOpen}
                        className={cn(
                          "flex min-h-12 w-full items-center justify-between rounded-xl px-4 text-left font-[family-name:var(--font-heading)] text-base font-semibold transition hover:bg-bg",
                          isCurrentTop ? "text-accent-600" : "text-primary",
                        )}
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={cn(
                            "size-5 shrink-0 text-muted transition-transform duration-200",
                            isOpen && "rotate-180 text-accent-600",
                          )}
                          aria-hidden
                        />
                      </button>

                      {isOpen && (
                        <ul className="mt-1 space-y-0.5 pb-2">
                          {item.children.map((c) => {
                            const subActive = pathname === c.href;
                            return (
                              <li key={c.href}>
                                <Link
                                  href={c.href}
                                  onClick={onClose}
                                  aria-current={subActive ? "page" : undefined}
                                  className={cn(
                                    "ml-4 flex min-h-10 items-center rounded-r-lg border-l-2 px-4 py-2 text-sm transition",
                                    subActive
                                      ? "border-accent bg-accent-100/30 font-semibold text-primary"
                                      : "border-line text-muted hover:bg-bg/60 hover:text-primary",
                                  )}
                                >
                                  {c.label}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={onClose}
                      aria-current={pathname === item.href ? "page" : undefined}
                      className={cn(
                        "flex min-h-12 items-center rounded-xl px-4 font-[family-name:var(--font-heading)] text-base font-semibold transition hover:bg-bg",
                        pathname === item.href ? "bg-accent-100/30 text-accent-600" : "text-primary",
                      )}
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="shrink-0 space-y-4 border-t border-line bg-bg/40 p-5">
          <ButtonLink href={globalCopy.header_cta_href} variant="gold" className="w-full" onClick={onClose}>
            {globalCopy.header_cta_label}
          </ButtonLink>
          <div className="flex flex-col gap-2 text-sm text-muted">
            <a href={`tel:${phone.replace(/\s/g, "")}`} className="flex items-center gap-2 hover:text-primary">
              <Phone className="size-4 shrink-0 text-accent-600" />
              <span className="truncate">{phone}</span>
            </a>
            <a href={`mailto:${email}`} className="flex items-center gap-2 hover:text-primary">
              <Mail className="size-4 shrink-0 text-accent-600" />
              <span className="truncate">{email}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
