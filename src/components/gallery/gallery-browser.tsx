"use client";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import type { PublicGalleryItem } from "@/lib/data/public";
import { Badge } from "@/components/ui/primitives";
import { SmartImage } from "@/components/ui/smart-image";
import { parseImageStyle } from "@/lib/image-style";
import { cn } from "@/lib/utils";

export function GalleryBrowser({ items }: { items: PublicGalleryItem[] }) {
  const photos = useMemo(() => items.filter((i) => i.media_type === "image"), [items]);
  const videos = useMemo(() => items.filter((i) => i.media_type === "video"), [items]);

  const [mode, setMode] = useState<"photos" | "videos">("photos");
  const [category, setCategory] = useState<string>("All");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(["All"]);
    photos.forEach((p) => set.add(p.category));
    return Array.from(set);
  }, [photos]);

  const filtered = useMemo(
    () => (category === "All" ? photos : photos.filter((p) => p.category === category)),
    [photos, category],
  );

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? null : (i + 1) % filtered.length));
      if (e.key === "ArrowLeft") setLightboxIdx((i) => (i === null ? null : (i - 1 + filtered.length) % filtered.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, filtered.length]);

  const activePhoto = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex self-start rounded-full border border-line bg-white p-1" role="tablist">
          {(
            [
              ["photos", `Photo Gallery (${photos.length})`],
              ["videos", `Video Gallery (${videos.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mode === id}
              onClick={() => setMode(id)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition",
                mode === id ? "bg-primary text-white" : "text-muted hover:text-primary",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {mode === "photos" && categories.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => { setCategory(c); setLightboxIdx(null); }}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                  category === c ? "bg-accent text-primary" : "border border-line bg-white text-muted hover:text-primary",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </div>

      {mode === "photos" ? (
        filtered.length === 0 ? (
          <div className="rounded-[var(--radius-card)] border border-line bg-white p-12 text-center text-muted">
            No photos published in the gallery yet.
          </div>
        ) : (
          <div className="columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3">
            {filtered.map((p, idx) => (
              <figure
                key={p.id}
                className="group relative break-inside-avoid overflow-hidden rounded-[var(--radius-card)] bg-primary/5"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="block w-full text-left focus-visible:outline-none"
                  aria-label={`View ${p.caption || p.title} in fullscreen`}
                >
                  <div className="relative">
                    <SmartImage
                      src={p.storage_path}
                      alt={p.alt_text || p.title}
                      fill
                      sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                      applyContainerSizing
                      wrapperClassName="aspect-[4/3] w-full"
                      className="transition-transform duration-700 ease-[var(--ease-premium)] group-hover:scale-105"
                    />
                    <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-primary-900/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    <figcaption className="absolute inset-x-0 bottom-0 p-4 text-sm text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      <Badge tone="gold" className="mb-1.5">{p.category}</Badge>
                      <p className="font-medium">{p.caption || p.title}</p>
                    </figcaption>
                  </div>
                </button>
              </figure>
            ))}
          </div>
        )
      ) : videos.length === 0 ? (
        <div className="rounded-[var(--radius-card)] border border-line bg-white p-12 text-center text-muted">
          No videos published in the gallery yet.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {videos.map((v) => (
            <article key={v.id} className="group overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]">
              <div className="relative aspect-video w-full overflow-hidden bg-primary-900">
                <video src={v.storage_path} controls className="h-full w-full object-cover" />
                <div className="pointer-events-none hidden">
                  <Play className="size-6" />
                </div>
              </div>
              <div className="p-5">
                <Badge tone="gold">{v.category}</Badge>
                <h2 className="mt-3 text-lg">{v.title}</h2>
                {v.caption && <p className="mt-1 text-sm text-muted">{v.caption}</p>}
              </div>
            </article>
          ))}
        </div>
      )}

      <AnimatePresence>
        {activePhoto && lightboxIdx !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.caption || activePhoto.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-primary-900/95 p-4 backdrop-blur-md"
            onClick={() => setLightboxIdx(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close lightbox"
              className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <X className="size-5" />
            </button>

            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length); }}
              aria-label="Previous image"
              className="absolute left-4 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <ChevronLeft className="size-6" />
            </button>

            <div className="relative max-h-[80vh] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl">
                <Image src={parseImageStyle(activePhoto.storage_path).src} alt={activePhoto.alt_text || activePhoto.title} fill sizes="100vw" className="object-contain" />
              </div>
              <p className="mt-4 text-center text-sm text-white/85">
                {activePhoto.caption || activePhoto.title} <span className="ml-2 text-white/50">({lightboxIdx + 1} / {filtered.length})</span>
              </p>
            </div>

            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setLightboxIdx((lightboxIdx + 1) % filtered.length); }}
              aria-label="Next image"
              className="absolute right-4 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <ChevronRight className="size-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
