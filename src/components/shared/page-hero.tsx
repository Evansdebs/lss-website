import { Breadcrumbs, Container, Eyebrow } from "@/components/ui/primitives";
import { SmartImage } from "@/components/ui/smart-image";
import { parseImageStyle } from "@/lib/image-style";

export function PageHero({
  title,
  description,
  image,
  eyebrow,
  crumbs,
}: {
  title: string;
  description?: string;
  image: string;
  eyebrow?: string;
  crumbs: { label: string; href?: string }[];
}) {
  const parsed = parseImageStyle(image);
  return (
    <section
      className="relative isolate flex items-center overflow-hidden bg-primary"
      style={parsed.heightPx > 0 ? { minHeight: `${parsed.heightPx}px` } : undefined}
    >
      <SmartImage src={image} alt="" fill priority sizes="100vw" className="-z-20 animate-slow-zoom" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-primary-900/95 via-primary-900/80 to-primary-900/40" />
      <Container className="py-20 md:py-28 lg:py-32">
        <Breadcrumbs light items={crumbs} />
        <div className="mt-6 max-w-3xl">
          {eyebrow && <Eyebrow light>{eyebrow}</Eyebrow>}
          <h1 className="mt-4 text-white">{title}</h1>
          {description && <p className="mt-5 max-w-2xl text-lg text-white/80 md:text-xl">{description}</p>}
        </div>
      </Container>
    </section>
  );
}
