"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Mail, Phone, X } from "lucide-react";
import { mainNav } from "@/data/navigation";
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
}: {
  open: boolean;
  onClose: () => void;
  pathname: string;
  settings?: WebsiteSettings;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const phone = settings?.phone || siteConfig.contact.phone;
  const email = settings?.email || siteConfig.contact.email;
  const globalCopy = resolveGlobalCopy(settings?.homepage_config);

  // Lock scroll, close on Escape, trap focus.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>("button, a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel) {
        const f = panel.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-[60] bg-primary-900/50 backdrop-blur-sm xl:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} aria-hidden />
          <motion.div
            id="mobile-menu"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-y-0 right-0 z-[70] flex w-full max-w-sm flex-col bg-white shadow-2xl xl:hidden"
          >
            <div className="flex h-[4.5rem] items-center justify-between border-b border-line px-5">
              <Logo schoolName={settings?.school_name} tagline={settings?.tagline} logoUrl={settings?.logo_url} />
              <button onClick={onClose} className="grid size-11 place-items-center rounded-full border border-line text-primary" aria-label="Close menu">
                <X className="size-5" />
              </button>
            </div>

            <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-3 py-4">
              <ul className="space-y-1">
                {mainNav.map((item, i) => {
                  const isOpen = expanded === item.label;
                  return (
                    <motion.li key={item.label} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.04, duration: 0.4 }}>
                      {item.children ? (
                        <>
                          <button
                            onClick={() => setExpanded(isOpen ? null : item.label)}
                            aria-expanded={isOpen}
                            className="flex min-h-12 w-full items-center justify-between rounded-xl px-4 text-left font-[family-name:var(--font-heading)] text-lg font-semibold text-primary hover:bg-bg"
                          >
                            {item.label}
                            <ChevronDown className={cn("size-5 text-muted transition-transform duration-300", isOpen && "rotate-180 text-accent-600")} aria-hidden />
                          </button>
                          <AnimatePresence initial={false}>
                            {isOpen && (
                              <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                                {item.children.map((c) => (
                                  <li key={c.href}>
                                    <Link href={c.href} onClick={onClose} aria-current={pathname === c.href ? "page" : undefined}
                                      className={cn("ml-4 flex min-h-11 items-center border-l-2 px-4 text-[0.95rem]", pathname === c.href ? "border-accent font-semibold text-primary" : "border-line text-muted hover:text-primary")}>
                                      {c.label}
                                    </Link>
                                  </li>
                                ))}
                              </motion.ul>
                            )}
                          </AnimatePresence>
                        </>
                      ) : (
                        <Link href={item.href} onClick={onClose} aria-current={pathname === item.href ? "page" : undefined}
                          className={cn("flex min-h-12 items-center rounded-xl px-4 font-[family-name:var(--font-heading)] text-lg font-semibold hover:bg-bg", pathname === item.href ? "text-accent-600" : "text-primary")}>
                          {item.label}
                        </Link>
                      )}
                    </motion.li>
                  );
                })}
              </ul>
            </nav>

            <div className="space-y-4 border-t border-line p-5">
              <ButtonLink href={globalCopy.header_cta_href} variant="gold" className="w-full" onClick={onClose}>{globalCopy.header_cta_label}</ButtonLink>
              <div className="flex flex-col gap-2 text-sm text-muted">
                <a href={`tel:${phone.replace(/\s/g, "")}`} className="flex items-center gap-2 hover:text-primary"><Phone className="size-4" />{phone}</a>
                <a href={`mailto:${email}`} className="flex items-center gap-2 hover:text-primary"><Mail className="size-4" />{email}</a>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
