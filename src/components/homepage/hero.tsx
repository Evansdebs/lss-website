"use client";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { ArrowRight, PlayCircle } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { parseImageStyle } from "@/lib/image-style";
import { resolveHomepageConfig } from "@/lib/site-content";
import { siteConfig } from "@/lib/site-config";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero({ config, schoolName }: { config?: Record<string, unknown>; schoolName?: string }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);

  const hc = resolveHomepageConfig(config);
  const heroStyle = parseImageStyle(hc.hero_image);
  const eyebrow = hc.hero_eyebrow?.trim() || `Welcome to ${schoolName || siteConfig.name}`;
  const headline = hc.hero_title;
  const accentWord = hc.hero_accent_word?.trim().toLowerCase();
  const words = headline.split(" ");

  return (
    <section
      ref={ref}
      className="relative isolate flex min-h-[calc(100svh-7rem)] items-end overflow-hidden bg-primary md:items-center"
      style={heroStyle.heightPx > 0 ? { minHeight: `${heroStyle.heightPx}px` } : undefined}
    >
      <motion.div style={{ y }} className="absolute inset-0 -z-10">
        <SmartImage src={hc.hero_image} alt="School campus" fill priority sizes="100vw" className="animate-slow-zoom" />
      </motion.div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-primary-900 via-primary-900/70 to-primary-900/20 md:bg-gradient-to-r md:from-primary-900/95 md:via-primary-900/65 md:to-transparent" />

      <div className="mx-auto w-full max-w-7xl px-5 pb-16 pt-32 sm:px-6 md:py-28 lg:px-8">
        <div className="max-w-2xl">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-accent backdrop-blur-md"
          >
            <span className="size-1.5 rounded-full bg-accent" aria-hidden /> {eyebrow}
          </motion.p>

          <h1 className="mt-6 text-white">
            {words.map((w, i) => {
              const clean = w.replace(/[^a-z0-9]/gi, "").toLowerCase();
              const isAccent = Boolean(accentWord && clean === accentWord);
              return (
                <span key={i} className="inline-block overflow-hidden pb-1 align-bottom">
                  <motion.span
                    className="inline-block"
                    initial={{ y: "105%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.8, ease: EASE, delay: 0.15 + i * 0.07 }}
                  >
                    {isAccent ? <span className="text-accent">{w}</span> : w}&nbsp;
                  </motion.span>
                </span>
              );
            })}
          </h1>

          {hc.hero_subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.7 }}
              className="mt-6 max-w-xl text-lg text-white/80 md:text-xl"
            >
              {hc.hero_subtitle}
            </motion.p>
          )}

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.85 }}
            className="mt-10 flex flex-col gap-3 xs:flex-row"
          >
            {hc.cta_primary_label && (
              <ButtonLink href={hc.cta_primary_href || "/admissions/apply"} variant="gold" size="lg">
                {hc.cta_primary_label} <ArrowRight className="size-4" />
              </ButtonLink>
            )}
            {hc.cta_secondary_label && (
              <ButtonLink href={hc.cta_secondary_href || "/about"} variant="ghostLight" size="lg">
                <PlayCircle className="size-5" /> {hc.cta_secondary_label}
              </ButtonLink>
            )}
          </motion.div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        aria-hidden
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 md:block"
      >
        <div className="flex h-11 w-7 justify-center rounded-full border-2 border-white/40 pt-2">
          <motion.span
            className="h-2 w-1 rounded-full bg-accent"
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
      </motion.div>
    </section>
  );
}
