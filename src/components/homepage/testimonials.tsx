"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { testimonials } from "@/data/home";
import { Container, SampleBadge, Section, SectionHeading } from "@/components/ui/primitives";

export function Testimonials() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = testimonials.length;
  const go = (d: number) => setI((v) => (v + d + n) % n);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI((v) => (v + 1) % n), 7000);
    return () => clearInterval(t);
  }, [paused, n]);

  const t = testimonials[i];
  return (
    <Section className="bg-bg">
      <Container>
        <SectionHeading align="center" eyebrow="Testimonials" title="What our community says" />
        <p className="mt-3 text-center"><SampleBadge /> <span className="text-sm text-muted">Sample testimonials until real, consented quotes are supplied.</span></p>
        <div
          className="relative mx-auto mt-12 max-w-4xl rounded-[var(--radius-media)] border border-line bg-white px-6 py-12 text-center shadow-[var(--shadow-card)] sm:px-14 md:py-16"
          onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
          role="region" aria-roledescription="carousel" aria-label="Testimonials"
        >
          <Quote className="mx-auto size-10 text-accent" aria-hidden />
          <div className="min-h-[11rem] sm:min-h-[9rem]" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.figure key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.45 }}>
                <blockquote className="mt-6 font-[family-name:var(--font-heading)] text-xl font-medium leading-relaxed text-primary md:text-2xl">“{t.quote}”</blockquote>
                <figcaption className="mt-6">
                  <span className="block font-semibold text-primary">{t.name}</span>
                  <span className="text-sm text-muted">{t.role}</span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>
          <div className="mt-8 flex items-center justify-center gap-4">
            <button onClick={() => go(-1)} className="grid size-11 place-items-center rounded-full border border-line text-primary transition hover:border-primary hover:bg-primary hover:text-white" aria-label="Previous testimonial"><ChevronLeft className="size-5" /></button>
            <div className="flex gap-2">
              {testimonials.map((_, k) => (
                <button key={k} onClick={() => setI(k)} aria-label={`Show testimonial ${k + 1}`} aria-current={k === i}
                  className="grid size-6 place-items-center"><span className={`block h-2 rounded-full transition-all duration-300 ${k === i ? "w-6 bg-accent" : "w-2 bg-line"}`} /></button>
              ))}
            </div>
            <button onClick={() => go(1)} className="grid size-11 place-items-center rounded-full border border-line text-primary transition hover:border-primary hover:bg-primary hover:text-white" aria-label="Next testimonial"><ChevronRight className="size-5" /></button>
          </div>
        </div>
      </Container>
    </Section>
  );
}
