"use client";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import type { GalleryPhoto, GalleryVideo } from "@/data/gallery";
import { Badge, SampleBadge } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const CATEGORIES = ["All", "Campus", "Academics", "Sports", "Student Life"] as const;

export function GalleryBrowser({ photos, videos }: { photos: GalleryPhoto[]; videos: GalleryVideo[] }) {
  const [mode, setMode] = useState<"photos" | "videos">("photos");
  const [category, setCategory] = useState<string>("All");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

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

        {mode === "photos" && (
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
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
                aria-label={`View ${p.caption} in fullscreen`}
              >
                <div className={cn("relative w-full overflow-hidden", p.aspect === "tall" ? "aspect-[3/4]" : p.aspect === "wide" ? "aspect-[16/10]" : "aspect-square")}>
                  <Image
                    src={p.src}
                    alt={p.alt}
                    fill
                    sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-[var(--ease-premium)] group-hover:scale-105"
                  />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-primary-900/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <figcaption className="absolute inset-x-0 bottom-0 p-4 text-sm text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <Badge tone="gold" className="mb-1.5">{p.category}</Badge>
                    <p className="font-medium">{p.caption}</p>
                  </figcaption>
                </div>
              </button>
            </figure>
          ))}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {videos.map((v) => (
            <article key={v.id} className="group overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]">
              <button
                type="button"
                onClick={() => toast.info("Sample video placeholder — upload school videos in the Admin Dashboard (Phase 10).")}
                className="relative block aspect-video w-full overflow-hidden"
              >
                <Image src={v.thumbnail} alt={v.title} fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 grid place-items-center bg-primary-900/40 transition group-hover:bg-primary-900/55">
                  <span className="grid size-14 place-items-center rounded-full bg-accent text-primary shadow-lg transition-transform group-hover:scale-110">
                    <Play className="ml-0.5 size-6 fill-current" aria-hidden />
                  </span>
                </div>
                <span className="absolute bottom-3 right-3 rounded bg-primary-900/80 px-2 py-0.5 text-xs font-semibold text-white">
                  {v.duration}
                </span>
              </button>
              <div className="p-5">
                <div className="flex items-center gap-2">
                  <Badge tone="gold">{v.category}</Badge>
                  <SampleBadge />
                </div>
                <h2 className="mt-3 text-lg">{v.title}</h2>
                <p className="mt-1 text-sm text-muted">{v.description}</p>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {activePhoto && lightboxIdx !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.caption}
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
                <Image src={activePhoto.src} alt={activePhoto.alt} fill sizes="100vw" className="object-contain" />
              </div>
              <p className="mt-4 text-center text-sm text-white/85">
                {activePhoto.caption} <span className="ml-2 text-white/50">({lightboxIdx + 1} / {filtered.length})</span>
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
