export type ImageFitMode = "cover" | "contain" | "fill";

export type ParsedImageStyle = {
  /** Clean image URL with ag_* sizing params stripped */
  src: string;
  fit: ImageFitMode;
  /** 50 to 200 (100 = normal) */
  zoom: number;
  /** 20 to 100 (100 = full container width) */
  widthPct: number;
  /** 0 = auto/default layout height, >0 = explicit height in px */
  heightPx: number;
  /** 0 to 100 (50 = center) */
  posX: number;
  /** 0 to 100 (50 = center) */
  posY: number;
  /** True if any sizing setting differs from defaults */
  isCustomized: boolean;
};

const PARAM_KEYS = ["ag_fit", "ag_zoom", "ag_w", "ag_h", "ag_x", "ag_y"] as const;

function clamp(n: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

export function parseImageStyle(rawUrl: string | null | undefined): ParsedImageStyle {
  const raw = (rawUrl ?? "").trim();
  if (!raw) {
    return {
      src: "",
      fit: "cover",
      zoom: 100,
      widthPct: 100,
      heightPx: 0,
      posX: 50,
      posY: 50,
      isCustomized: false,
    };
  }

  try {
    const isRelative = !/^https?:\/\//i.test(raw);
    const parsed = new URL(raw, "https://placeholder.local");
    const sp = parsed.searchParams;

    const fitRaw = sp.get("ag_fit");
    const fit: ImageFitMode =
      fitRaw === "contain" || fitRaw === "fill" || fitRaw === "cover" ? fitRaw : "cover";
    const zoom = sp.has("ag_zoom") ? clamp(Number(sp.get("ag_zoom")), 30, 250, 100) : 100;
    const widthPct = sp.has("ag_w") ? clamp(Number(sp.get("ag_w")), 20, 100, 100) : 100;
    const heightPx = sp.has("ag_h") ? clamp(Number(sp.get("ag_h")), 0, 1000, 0) : 0;
    const posX = sp.has("ag_x") ? clamp(Number(sp.get("ag_x")), 0, 100, 50) : 50;
    const posY = sp.has("ag_y") ? clamp(Number(sp.get("ag_y")), 0, 100, 50) : 50;

    for (const k of PARAM_KEYS) sp.delete(k);

    const qs = sp.toString();
    const cleanSrc = isRelative
      ? `${parsed.pathname.startsWith("/") && !raw.startsWith("/") ? parsed.pathname.slice(1) : parsed.pathname}${qs ? `?${qs}` : ""}${parsed.hash}`
      : `${parsed.origin}${parsed.pathname}${qs ? `?${qs}` : ""}${parsed.hash}`;

    const isCustomized =
      fit !== "cover" || zoom !== 100 || widthPct !== 100 || heightPx > 0 || posX !== 50 || posY !== 50;

    return { src: cleanSrc, fit, zoom, widthPct, heightPx, posX, posY, isCustomized };
  } catch {
    return {
      src: raw,
      fit: "cover",
      zoom: 100,
      widthPct: 100,
      heightPx: 0,
      posX: 50,
      posY: 50,
      isCustomized: false,
    };
  }
}

export function buildImageStyleUrl(
  rawUrl: string,
  patch: Partial<Omit<ParsedImageStyle, "src" | "isCustomized">>,
): string {
  const current = parseImageStyle(rawUrl);
  if (!current.src) return "";

  const next = {
    fit: patch.fit ?? current.fit,
    zoom: patch.zoom !== undefined ? clamp(patch.zoom, 30, 250, 100) : current.zoom,
    widthPct: patch.widthPct !== undefined ? clamp(patch.widthPct, 20, 100, 100) : current.widthPct,
    heightPx: patch.heightPx !== undefined ? clamp(patch.heightPx, 0, 1000, 0) : current.heightPx,
    posX: patch.posX !== undefined ? clamp(patch.posX, 0, 100, 50) : current.posX,
    posY: patch.posY !== undefined ? clamp(patch.posY, 0, 100, 50) : current.posY,
  };

  try {
    const isRelative = !/^https?:\/\//i.test(current.src);
    const parsed = new URL(current.src, "https://placeholder.local");
    const sp = parsed.searchParams;

    if (next.fit !== "cover") sp.set("ag_fit", next.fit);
    if (next.zoom !== 100) sp.set("ag_zoom", String(next.zoom));
    if (next.widthPct !== 100) sp.set("ag_w", String(next.widthPct));
    if (next.heightPx > 0) sp.set("ag_h", String(next.heightPx));
    if (next.posX !== 50) sp.set("ag_x", String(next.posX));
    if (next.posY !== 50) sp.set("ag_y", String(next.posY));

    const qs = sp.toString();
    return isRelative
      ? `${parsed.pathname.startsWith("/") && !current.src.startsWith("/") ? parsed.pathname.slice(1) : parsed.pathname}${qs ? `?${qs}` : ""}${parsed.hash}`
      : `${parsed.origin}${parsed.pathname}${qs ? `?${qs}` : ""}${parsed.hash}`;
  } catch {
    return current.src;
  }
}

export function formatImageStyleSummary(s: ParsedImageStyle): string {
  const parts: string[] = [];
  if (s.fit !== "cover") parts.push(s.fit);
  if (s.zoom !== 100) parts.push(`${s.zoom}% zoom`);
  if (s.widthPct !== 100) parts.push(`${s.widthPct}% W`);
  if (s.heightPx > 0) parts.push(`${s.heightPx}px H`);
  if (s.posX !== 50 || s.posY !== 50) parts.push(`pos ${s.posX}/${s.posY}`);
  return parts.join(" • ");
}
