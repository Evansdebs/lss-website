import Image, { type ImageProps } from "next/image";
import { parseImageStyle } from "@/lib/image-style";
import { cn } from "@/lib/utils";

type SmartImageProps = Omit<ImageProps, "src"> & {
  src: string;
  /** Applied to wrapper when applyContainerSizing is true */
  wrapperClassName?: string;
  /** When true, wraps <Image fill> in a relative div that respects admin widthPct and heightPx overrides */
  applyContainerSizing?: boolean;
};

/**
 * Drop-in replacement for Next.js <Image> that automatically respects admin-configured
 * size, fit (cover/contain/fill), zoom, focal position (X/Y), width %, and height (px).
 */
export function SmartImage({
  src,
  alt,
  className,
  style,
  wrapperClassName,
  applyContainerSizing = false,
  ...rest
}: SmartImageProps) {
  const parsed = parseImageStyle(src);
  if (!parsed.src) return null;

  const imgStyle: React.CSSProperties = {
    ...style,
    objectFit: parsed.fit,
    objectPosition: `${parsed.posX}% ${parsed.posY}%`,
    ...(parsed.zoom !== 100
      ? {
          transform: `scale(${parsed.zoom / 100})`,
          transformOrigin: `${parsed.posX}% ${parsed.posY}%`,
        }
      : {}),
  };

  const imageEl = (
    <Image
      src={parsed.src}
      alt={alt}
      className={cn(
        parsed.fit === "contain" ? "object-contain" : parsed.fit === "fill" ? "object-fill" : "object-cover",
        className,
      )}
      style={imgStyle}
      {...rest}
    />
  );

  if (!applyContainerSizing) return imageEl;

  const boxStyle: React.CSSProperties = {
    ...(parsed.widthPct < 100 ? { width: `${parsed.widthPct}%`, marginInline: "auto" } : {}),
    ...(parsed.heightPx > 0 ? { height: `${parsed.heightPx}px`, aspectRatio: "auto" } : {}),
  };

  return (
    <div className={cn("relative overflow-hidden", wrapperClassName)} style={boxStyle}>
      {imageEl}
    </div>
  );
}
