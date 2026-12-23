"use client";
import { useEffect, useState } from "react";
import { Menu, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "lss_first_visit_menu_guide_v1";

export function FirstVisitPopup({
  enabled = true,
  title = "Welcome to Our School Website",
  message = "You can easily access Admissions, Academics, News, Events, Gallery, and other features anytime by clicking the Menu Bar at the top of the page.",
  buttonLabel = "OK",
}: {
  enabled?: boolean;
  title?: string;
  message?: string;
  buttonLabel?: string;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    try {
      const seen = window.localStorage.getItem(STORAGE_KEY);
      if (!seen) {
        const timer = window.setTimeout(() => setVisible(true), 500);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Ignore storage access errors in restricted private browsing contexts
    }
  }, [enabled]);

  const dismiss = () => {
    setVisible(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  };

  if (!visible || !enabled) return null;

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-primary-900/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="first-visit-title"
      onClick={dismiss}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-[var(--radius-media)] border border-line bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-primary px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent text-primary shadow">
              <Menu className="size-5" aria-hidden />
            </span>
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest text-accent">
                <Sparkles className="size-3" aria-hidden /> Quick Tip
              </span>
              <h2 id="first-visit-title" className="mt-0.5 text-lg font-bold text-white">
                {title}
              </h2>
            </div>
          </div>
        </div>

        <div className="space-y-5 p-6">
          <p className="text-sm leading-relaxed text-ink/85 sm:text-base">{message}</p>

          <div className="flex items-center gap-2.5 rounded-xl border border-line bg-bg/70 px-3.5 py-2.5 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 font-bold uppercase tracking-wider text-primary shadow-2xs">
              <Menu className="size-3.5" aria-hidden /> Menu
            </span>
            <span>Look for the navigation &amp; menu bar at the top of any page.</span>
          </div>

          <div className="flex justify-end">
            <Button type="button" variant="gold" size="sm" onClick={dismiss} className="min-w-28">
              {buttonLabel || "OK"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
