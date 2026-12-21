"use client";
import { Link2, Share2 } from "lucide-react";
import { toast } from "sonner";

export function ShareButtons({ title, slug }: { title: string; slug: string }) {
  const getUrl = () => (typeof window !== "undefined" ? `${window.location.origin}/news/${slug}` : "");

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(getUrl());
      toast.success("Article link copied to clipboard");
    } catch {
      toast.error("Could not copy link");
    }
  };

  const shareWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(`${title} — ${getUrl()}`)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
        <Share2 className="size-4 text-accent-600" aria-hidden /> Share:
      </span>
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-semibold text-primary transition hover:border-primary"
      >
        <Link2 className="size-3.5" aria-hidden /> Copy link
      </button>
      <button
        type="button"
        onClick={shareWhatsApp}
        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-semibold text-primary transition hover:border-emerald-600 hover:text-emerald-700"
      >
        WhatsApp
      </button>
    </div>
  );
}
