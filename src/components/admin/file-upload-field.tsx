"use client";
import { useRef, useState } from "react";
import { ExternalLink, Loader2, RotateCcw, SlidersHorizontal, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/form-controls";
import {
  buildImageStyleUrl,
  formatImageStyleSummary,
  parseImageStyle,
  type ImageFitMode,
} from "@/lib/image-style";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { uploadPublicMediaAction } from "@/server/actions/admin";
import { cn } from "@/lib/utils";

const HEIGHT_PRESETS = [
  { label: "Auto", px: 0 },
  { label: "44px (Logo)", px: 44 },
  { label: "64px (Lg Logo)", px: 64 },
  { label: "220px (Sm)", px: 220 },
  { label: "340px (Md)", px: 340 },
  { label: "480px (Lg)", px: 480 },
  { label: "620px (XL)", px: 620 },
] as const;

export function FileUploadField({
  label,
  value,
  onChange,
  onUploaded,
  folder,
  accept = "image/*",
  placeholder = "Paste URL or upload a file…",
  previewType = "image",
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  /** Optional callback invoked right after a file finishes uploading so parent forms can auto-save */
  onUploaded?: (url: string) => void | Promise<void>;
  folder: string;
  accept?: string;
  placeholder?: string;
  previewType?: "image" | "file" | "video";
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [showSizer, setShowSizer] = useState(false);

  const parsed = parseImageStyle(value);
  const isNonImageFile =
    previewType !== "image" || /\.(pdf|docx?|mp4|webm)(\?|$)/i.test(parsed.src);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      toast.error("File exceeds the 15 MB upload limit.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setUploading(true);
    try {
      let uploadedUrl = "";
      const cleanFolder = folder.replace(/[^a-z0-9-_]/gi, "") || "uploads";
      const ext = file.name.includes(".") ? file.name.split(".").pop()?.toLowerCase() : "bin";
      const baseName =
        file.name
          .replace(/\.[^/.]+$/, "")
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9\s-]/g, "")
          .replace(/\s+/g, "-")
          .slice(0, 60) || "file";
      const storagePath = `${cleanFolder}/${Date.now()}-${baseName}.${ext}`;

      // 1) Try direct browser upload to Supabase Storage first (bypasses Next.js / Vercel serverless body limits)
      const browserSupabase = createSupabaseBrowserClient();
      if (browserSupabase) {
        const { error: directErr } = await browserSupabase.storage
          .from("public-media")
          .upload(storagePath, file, {
            contentType: file.type || "application/octet-stream",
            upsert: true,
          });
        if (!directErr) {
          const { data: pub } = browserSupabase.storage.from("public-media").getPublicUrl(storagePath);
          uploadedUrl = pub.publicUrl;
        }
      }

      // 2) Fall back to privileged Server Action (uses service role & auto-creates bucket if needed)
      if (!uploadedUrl) {
        const fd = new FormData();
        fd.set("file", file);
        fd.set("folder", cleanFolder);
        const res = await uploadPublicMediaAction(fd);
        if (!res.ok) {
          toast.error(res.error);
          return;
        }
        uploadedUrl = res.data.url;
      }

      onChange(uploadedUrl);
      if (onUploaded) {
        await onUploaded(uploadedUrl);
      } else {
        toast.success("File uploaded");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed. Please try a smaller image or check your connection.";
      toast.error(msg);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const updateStyle = (patch: Partial<Parameters<typeof buildImageStyleUrl>[1]>) => {
    if (!parsed.src) return;
    onChange(buildImageStyleUrl(value, patch));
  };

  const resetStyle = () => {
    if (!parsed.src) return;
    onChange(parsed.src);
  };

  const summary = formatImageStyleSummary(parsed);

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-primary">{label}</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={parsed.src}
          onChange={(e) => {
            const rawNext = e.target.value;
            if (!rawNext.trim()) {
              onChange("");
              return;
            }
            onChange(
              parsed.isCustomized
                ? buildImageStyleUrl(rawNext, {
                    fit: parsed.fit,
                    zoom: parsed.zoom,
                    widthPct: parsed.widthPct,
                    heightPx: parsed.heightPx,
                    posX: parsed.posX,
                    posY: parsed.posY,
                  })
                : rawNext,
            );
          }}
          placeholder={placeholder}
          className="min-h-11 flex-1 text-sm"
        />
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFile}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-line bg-bg px-4 text-sm font-semibold text-primary transition hover:border-primary/40 hover:bg-white disabled:opacity-60"
        >
          {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
          {uploading ? "Uploading…" : "Upload"}
        </button>
      </div>

      {parsed.src && (
        <div className="space-y-3 rounded-xl border border-line bg-bg/60 p-3">
          <div className="flex flex-wrap items-center gap-3">
            {!isNonImageFile && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={parsed.src}
                alt=""
                className="size-12 shrink-0 rounded-lg border border-line bg-white object-cover"
                style={{ objectFit: parsed.fit, objectPosition: `${parsed.posX}% ${parsed.posY}%` }}
              />
            )}
            <a
              href={parsed.src}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-w-0 flex-1 items-center gap-1.5 truncate text-xs font-medium text-primary hover:text-accent-600"
            >
              <ExternalLink className="size-3.5 shrink-0" />
              <span className="truncate">{parsed.src}</span>
            </a>

            {!isNonImageFile && (
              <button
                type="button"
                onClick={() => setShowSizer((s) => !s)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition",
                  showSizer || parsed.isCustomized
                    ? "border-primary bg-primary text-white"
                    : "border-line bg-white text-primary hover:border-primary/40",
                )}
              >
                <SlidersHorizontal className="size-3.5" />
                <span>Adjust Size</span>
                {summary && (
                  <span className="rounded bg-accent px-1.5 py-0.5 text-[10px] font-bold text-primary">
                    {summary}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onChange("");
                setShowSizer(false);
              }}
              className="rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-red-600"
              aria-label="Clear file"
            >
              <X className="size-4" />
            </button>
          </div>

          {!isNonImageFile && showSizer && (
            <div className="space-y-4 rounded-xl border border-line bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  Image Size, Fit &amp; Position
                </p>
                {parsed.isCustomized && (
                  <button
                    type="button"
                    onClick={resetStyle}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-primary"
                  >
                    <RotateCcw className="size-3.5" /> Reset Size
                  </button>
                )}
              </div>

              {/* Live Visual Preview */}
              <div className="rounded-xl border border-dashed border-line bg-bg/70 p-3">
                <div
                  className="relative mx-auto overflow-hidden rounded-lg border border-line bg-slate-100"
                  style={{
                    width: `${parsed.widthPct}%`,
                    height: parsed.heightPx > 0 ? `${Math.min(parsed.heightPx, 240)}px` : "160px",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={parsed.src}
                    alt="Size preview"
                    className="size-full transition-transform duration-150"
                    style={{
                      objectFit: parsed.fit,
                      objectPosition: `${parsed.posX}% ${parsed.posY}%`,
                      transform: parsed.zoom !== 100 ? `scale(${parsed.zoom / 100})` : undefined,
                      transformOrigin: `${parsed.posX}% ${parsed.posY}%`,
                    }}
                  />
                </div>
                <p className="mt-2 text-center text-[11px] text-muted">
                  Live preview • Width {parsed.widthPct}% • Height{" "}
                  {parsed.heightPx > 0 ? `${parsed.heightPx}px` : "Auto"} • Zoom {parsed.zoom}%
                </p>
              </div>

              {/* Fit Mode */}
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-primary">Fit Mode</span>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "cover", label: "Cover (Fill Frame)" },
                      { id: "contain", label: "Contain (Full Image, No Crop)" },
                      { id: "fill", label: "Stretch to Fit" },
                    ] as { id: ImageFitMode; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateStyle({ fit: opt.id })}
                      className={cn(
                        "rounded-lg border px-3 py-1.5 text-xs font-semibold transition",
                        parsed.fit === opt.id
                          ? "border-primary bg-primary text-white"
                          : "border-line bg-bg/50 text-ink hover:border-primary/40",
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Height Presets & Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-primary">Height</span>
                  <span className="font-mono text-muted">
                    {parsed.heightPx > 0 ? `${parsed.heightPx} px` : "Auto (Layout Default)"}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {HEIGHT_PRESETS.map((p) => (
                    <button
                      key={p.px}
                      type="button"
                      onClick={() => updateStyle({ heightPx: p.px })}
                      className={cn(
                        "rounded-md border px-2.5 py-1 text-[11px] font-semibold transition",
                        parsed.heightPx === p.px
                          ? "border-accent bg-accent text-primary"
                          : "border-line bg-white text-muted hover:text-primary",
                      )}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={800}
                    step={4}
                    value={parsed.heightPx}
                    onChange={(e) => updateStyle({ heightPx: Number(e.target.value) })}
                    className="flex-1 accent-primary"
                    aria-label="Image height in pixels"
                  />
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    value={parsed.heightPx}
                    onChange={(e) => updateStyle({ heightPx: Number(e.target.value) || 0 })}
                    className="w-20 rounded-lg border border-line px-2 py-1 text-xs text-ink"
                    aria-label="Exact height px"
                  />
                </div>
              </div>

              {/* Width & Zoom Sliders */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-primary">Container Width</span>
                    <span className="font-mono text-muted">{parsed.widthPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={100}
                    step={5}
                    value={parsed.widthPct}
                    onChange={(e) => updateStyle({ widthPct: Number(e.target.value) })}
                    className="w-full accent-primary"
                    aria-label="Image width percentage"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-primary">Image Zoom / Scale</span>
                    <span className="font-mono text-muted">{parsed.zoom}%</span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={200}
                    step={5}
                    value={parsed.zoom}
                    onChange={(e) => updateStyle({ zoom: Number(e.target.value) })}
                    className="w-full accent-primary"
                    aria-label="Image zoom percentage"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-primary">Horizontal Focus (Left ↔ Right)</span>
                    <span className="font-mono text-muted">{parsed.posX}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={parsed.posX}
                    onChange={(e) => updateStyle({ posX: Number(e.target.value) })}
                    className="w-full accent-primary"
                    aria-label="Horizontal focal position"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-primary">Vertical Focus (Top ↕ Bottom)</span>
                    <span className="font-mono text-muted">{parsed.posY}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={parsed.posY}
                    onChange={(e) => updateStyle({ posY: Number(e.target.value) })}
                    className="w-full accent-primary"
                    aria-label="Vertical focal position"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
