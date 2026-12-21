"use client";
import { useRef, useState } from "react";
import { ExternalLink, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/form-controls";
import { uploadPublicMediaAction } from "@/server/actions/admin";

export function FileUploadField({
  label,
  value,
  onChange,
  folder,
  accept = "image/*",
  placeholder = "Paste URL or upload a file…",
  previewType = "image",
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: string;
  accept?: string;
  placeholder?: string;
  previewType?: "image" | "file" | "video";
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.set("file", file);
      fd.set("folder", folder);
      const res = await uploadPublicMediaAction(fd);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      onChange(res.data.url);
      toast.success("File uploaded to Supabase Storage");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-primary">{label}</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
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
      {value && (
        <div className="flex items-center gap-3 rounded-xl border border-line bg-bg/60 p-2.5">
          {previewType === "image" && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="size-12 rounded-lg object-cover border border-line" />
          )}
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-w-0 flex-1 items-center gap-1.5 truncate text-xs font-medium text-primary hover:text-accent-600"
          >
            <ExternalLink className="size-3.5 shrink-0" />
            <span className="truncate">{value}</span>
          </a>
          <button
            type="button"
            onClick={() => onChange("")}
            className="rounded-lg p-1 text-muted hover:bg-red-50 hover:text-red-600"
            aria-label="Clear file"
          >
            <X className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
