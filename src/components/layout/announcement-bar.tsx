"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Megaphone, X } from "lucide-react";

type Announcement = { id: string; message: string; href?: string };

export function AnnouncementBar({ items }: { items: Announcement[] }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    if (sessionStorage.getItem("announce-dismissed") === "1") setOpen(false);
  }, []);

  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % items.length), 6000);
    return () => clearInterval(t);
  }, [items.length]);

  if (!open || items.length === 0) return null;
  const item = items[index];

  return (
    <div className="relative bg-primary-900 text-white" role="region" aria-label="Announcements">
      <div className="mx-auto flex min-h-10 max-w-7xl items-center justify-center gap-3 px-12 py-2 text-center text-[13px] sm:text-sm">
        <Megaphone className="hidden size-4 shrink-0 text-accent sm:block" aria-hidden />
        <AnimatePresence mode="wait">
          <motion.p key={item.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35 }} aria-live="polite">
            {item.href ? (
              <Link href={item.href} className="group inline-flex items-center gap-1.5 hover:text-accent">
                {item.message}
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
            ) : item.message}
          </motion.p>
        </AnimatePresence>
      </div>
      <button
        onClick={() => { setOpen(false); sessionStorage.setItem("announce-dismissed", "1"); }}
        className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
        aria-label="Dismiss announcements"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
