import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, Building2, CalendarDays, GraduationCap, MapPin,
  Quote, ShieldCheck, Sprout, Trophy, UserRound, Users,
} from "lucide-react";
import { format } from "date-fns";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/reveal";
import { CountUp } from "@/components/animations/count-up";
import { ButtonLink } from "@/components/ui/button";
import { Badge, Container, Eyebrow, Section, SectionHeading } from "@/components/ui/primitives";
import { SmartImage } from "@/components/ui/smart-image";
import { IMAGES, programmes as fallbackProgrammes } from "@/data/home";
import { parseImageStyle } from "@/lib/image-style";
import type {
  PublicEvent, PublicNewsArticle, PublicProgramme, PublicTestimonial, SchoolStat, WebsiteSettings,
} from "@/lib/data/public";
import { resolveHomepageConfig, resolveProgrammeImages, type FullHomepageConfig } from "@/lib/site-content";
import { siteConfig } from "@/lib/site-config";

const icons = { GraduationCap, Users, Building2, Sprout, ShieldCheck, Trophy };

export function Welcome({ settings }: { settings?: WebsiteSettings }) {
  const info = settings?.school_info;
  const hc = resolveHomepageConfig(settings?.homepage_config);
  const schoolName = settings?.school_name || siteConfig.name;
  const welcomeEyebrow = hc.welcome_eyebrow?.trim() || `Welcome to ${schoolName}`;
  const headteacherName = info?.headteacher_name || "Headteacher";
  const headteacherTitle = info?.headteacher_title || "Headteacher";
  const headteacherPhoto = info?.headteacher_photo || IMAGES.student;
  const htStyle = parseImageStyle(headteacherPhoto);
  const headteacherMessage =
    info?.headteacher_message ||
    "Education is not only about knowledge — it is about character, curiosity and the courage to make a difference.";
  const history =
    info?.history ||
    "Our school provides a nurturing environment in which learners build strong academic foundations, discover their talents and grow into responsible citizens.";

  return (
    <Section className="bg-white">
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative order-2 lg:order-1">
          <SmartImage
            src={hc.welcome_image || IMAGES.learning}
            alt="Learning at our school"
            fill
            sizes="(min-width:1024px) 50vw, 100vw"
            applyContainerSizing
            wrapperClassName="aspect-[4/5] rounded-[var(--radius-media)] sm:aspect-[5/4] lg:aspect-[4/5]"
          />
          <div className="absolute -bottom-6 right-4 w-56 rounded-2xl border border-line bg-white p-4 shadow-[var(--shadow-lift)] sm:right-8 sm:w-64">
            <div className="flex items-center gap-3">
              <div
                className="relative size-14 shrink-0 overflow-hidden rounded-full ring-2 ring-accent"
                style={htStyle.heightPx > 0 ? { width: `${htStyle.heightPx}px`, height: `${htStyle.heightPx}px` } : undefined}
              >
                <SmartImage src={headteacherPhoto} alt={headteacherName} fill sizes="96px" />
              </div>
              <div>
                <p className="font-[family-name:var(--font-heading)] font-bold text-primary">{headteacherName}</p>
                <p className="text-xs text-muted">{headteacherTitle}</p>
              </div>
            </div>
          </div>
          <div aria-hidden className="absolute -left-4 -top-4 -z-10 size-32 rounded-3xl bg-accent/20 sm:-left-6 sm:-top-6" />
        </Reveal>

        <Reveal className="order-1 lg:order-2" delay={0.1}>
          <Eyebrow>{welcomeEyebrow}</Eyebrow>
          <h2 className="mt-4">{hc.welcome_heading}</h2>
          <p className="mt-6 whitespace-pre-line text-lg text-muted">{history}</p>
          {info?.mission && <p className="mt-4 text-muted">{info.mission}</p>}
          <blockquote className="mt-8 border-l-4 border-accent pl-5 italic text-ink">
            “{headteacherMessage}”
            <footer className="mt-2 text-sm not-italic text-muted">— {headteacherName}</footer>
          </blockquote>
          {hc.welcome_cta_label && (
            <ButtonLink href={hc.welcome_cta_href || "/about"} variant="primary" className="mt-8">
              {hc.welcome_cta_label} <ArrowRight className="size-4" />
            </ButtonLink>
          )}
        </Reveal>
      </Container>
    </Section>
  );
}

export function WhyChooseUs({ config }: { config?: FullHomepageConfig }) {
  const hc = config ?? resolveHomepageConfig();
  return (
    <Section>
      <Container>
        <Reveal>
          <SectionHeading align="center" eyebrow={hc.why_eyebrow} title={hc.why_title} description={hc.why_description} />
        </Reveal>
        <Stagger className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {hc.why_items.map((f, i) => {
            const Icon = icons[f.icon] ?? GraduationCap;
            return (
              <StaggerItem key={`${f.title}-${i}`}>
                <article className="group relative h-full overflow-hidden rounded-[var(--radius-card)] border border-line bg-white p-7 transition-all duration-500 ease-[var(--ease-premium)] hover:-translate-y-1 hover:border-transparent hover:shadow-[var(--shadow-lift)] md:p-8">
                  <span className="absolute right-6 top-5 font-[family-name:var(--font-heading)] text-5xl font-extrabold text-primary/[0.05]" aria-hidden>
                    0{i + 1}
                  </span>
                  <div className="grid size-14 place-items-center rounded-2xl bg-primary text-accent transition-all duration-500 group-hover:scale-105 group-hover:bg-accent group-hover:text-primary">
                    <Icon className="size-6" aria-hidden />
                  </div>
                  <h3 className="mt-6 text-xl">{f.title}</h3>
                  <p className="mt-3 text-muted">{f.text}</p>
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-accent transition-transform duration-500 group-hover:scale-x-100" />
                </article>
              </StaggerItem>
            );
          })}
        </Stagger>
      </Container>
    </Section>
  );
}

export function Programmes({
  liveProgrammes,
  config,
  rawHomepageConfig,
}: {
  liveProgrammes?: PublicProgramme[];
  config?: FullHomepageConfig;
  rawHomepageConfig?: Record<string, unknown>;
}) {
  const hc = config ?? resolveHomepageConfig();
  const progImages = resolveProgrammeImages(rawHomepageConfig);
  const hasLive = liveProgrammes && liveProgrammes.length > 0;
  const items = hasLive
    ? liveProgrammes.map((p, idx) => ({
        title: p.level_name,
        ages: p.age_range ?? "All learners",
        text: p.overview,
        href: `/academics/${p.slug}`,
        image: progImages[p.slug] || fallbackProgrammes[idx % fallbackProgrammes.length].image,
      }))
    : fallbackProgrammes;

  return (
    <Section className="bg-white">
      <Container>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <SectionHeading eyebrow={hc.programmes_eyebrow} title={hc.programmes_title} />
          </Reveal>
          {hc.programmes_cta_label && (
            <Reveal delay={0.1}>
              <ButtonLink href="/academics" variant="outline">
                {hc.programmes_cta_label} <ArrowRight className="size-4" />
              </ButtonLink>
            </Reveal>
          )}
        </div>
        <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {items.map((p, i) => {
            const ps = parseImageStyle(p.image);
            return (
              <StaggerItem key={p.title} className={items.length === 4 ? "lg:col-span-3" : i < 2 ? "lg:col-span-3" : "lg:col-span-2"}>
                <Link
                  href={p.href}
                  className="group relative block aspect-[4/5] overflow-hidden rounded-[var(--radius-media)] sm:aspect-[4/5] lg:aspect-auto lg:h-[26rem]"
                  style={{
                    ...(ps.widthPct < 100 ? { width: `${ps.widthPct}%`, marginInline: "auto" } : {}),
                    ...(ps.heightPx > 0 ? { height: `${ps.heightPx}px`, aspectRatio: "auto" } : {}),
                  }}
                >
                  <SmartImage src={p.image} alt={`${p.title} learners`} fill sizes="(min-width:1024px) 40vw, (min-width:640px) 50vw, 100vw" className="transition-transform duration-700 ease-[var(--ease-premium)] group-hover:scale-105" />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-primary-900/90 via-primary-900/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <Badge tone="gold">{p.ages}</Badge>
                    <h3 className="mt-3 text-2xl text-white">{p.title}</h3>
                    <p className="mt-1 line-clamp-2 text-white/75">{p.text}</p>
                  </div>
                  <span className="absolute right-5 top-5 grid size-11 place-items-center rounded-full bg-white/15 text-white backdrop-blur-md transition-all duration-500 group-hover:rotate-45 group-hover:bg-accent group-hover:text-primary">
                    <ArrowUpRight className="size-5" aria-hidden />
                  </span>
                </Link>
              </StaggerItem>
            );
          })}
        </Stagger>
      </Container>
    </Section>
  );
}

export function Stats({ stats }: { stats?: SchoolStat[] }) {
  if (!stats || stats.length === 0) return null;
  return (
    <section className="relative overflow-hidden bg-primary py-16 md:py-20">
      <div aria-hidden className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:28px_28px]" />
      <Container className="relative">
        <dl className="grid grid-cols-2 gap-y-10 lg:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08} className="flex flex-col text-center lg:border-l lg:border-white/10 lg:first:border-0">
              <dt className="order-2 mt-2 text-sm font-medium uppercase tracking-[0.14em] text-white/70">{s.label}</dt>
              <dd className="font-[family-name:var(--font-heading)] text-4xl font-extrabold text-accent sm:text-5xl lg:text-6xl">
                <CountUp to={s.value} suffix={s.suffix ?? ""} />
              </dd>
            </Reveal>
          ))}
        </dl>
      </Container>
    </section>
  );
}

export function Facilities({ config }: { config?: FullHomepageConfig }) {
  const hc = config ?? resolveHomepageConfig();
  return (
    <Section>
      <Container>
        <Reveal>
          <SectionHeading align="center" eyebrow={hc.facilities_eyebrow} title={hc.facilities_title} />
        </Reveal>
        <Stagger className="mt-12 grid auto-rows-[16rem] gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[15rem]">
          {hc.facilities_items.map((f, i) => {
            const fs = parseImageStyle(f.image || IMAGES.classroom);
            return (
              <StaggerItem key={`${f.title}-${i}`} className={i === 0 ? "sm:col-span-2 lg:row-span-2" : i === 3 ? "lg:col-span-2" : ""}>
                <figure
                  className="group relative h-full overflow-hidden rounded-[var(--radius-card)]"
                  style={{
                    ...(fs.widthPct < 100 ? { width: `${fs.widthPct}%`, marginInline: "auto" } : {}),
                    ...(fs.heightPx > 0 ? { height: `${fs.heightPx}px` } : {}),
                  }}
                >
                  <SmartImage src={f.image || IMAGES.classroom} alt={f.title} fill sizes="(min-width:1024px) 50vw, (min-width:640px) 50vw, 100vw" className="transition-transform duration-700 ease-[var(--ease-premium)] group-hover:scale-110" />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-primary-900/85 via-primary-900/10 to-transparent transition-opacity duration-500" />
                  <figcaption className="absolute inset-x-0 bottom-0 p-5">
                    <h3 className="text-lg text-white md:text-xl">{f.title}</h3>
                    <p className="mt-1 max-h-0 overflow-hidden text-sm text-white/80 opacity-0 transition-all duration-500 group-hover:max-h-12 group-hover:opacity-100 max-lg:max-h-12 max-lg:opacity-100">
                      {f.text}
                    </p>
                  </figcaption>
                </figure>
              </StaggerItem>
            );
          })}
        </Stagger>
        {hc.facilities_cta_label && (
          <div className="mt-10 text-center">
            <ButtonLink href={hc.facilities_cta_href || "/student-life/facilities"} variant="outline">
              {hc.facilities_cta_label} <ArrowRight className="size-4" />
            </ButtonLink>
          </div>
        )}
      </Container>
    </Section>
  );
}

export function StudentLife({ config }: { config?: FullHomepageConfig }) {
  const hc = config ?? resolveHomepageConfig();
  return (
    <Section className="bg-white">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            eyebrow={hc.student_life_eyebrow}
            title={hc.student_life_title}
            description={hc.student_life_description}
          />
          {hc.student_life_cta_label && (
            <ButtonLink href={hc.student_life_cta_href || "/student-life"} className="mt-8">
              {hc.student_life_cta_label} <ArrowRight className="size-4" />
            </ButtonLink>
          )}
        </Reveal>
        <Stagger className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-8 lg:grid-cols-3">
          {hc.student_life_items.map((s, i) => {
            const ss = parseImageStyle(s.image || IMAGES.sports);
            return (
              <StaggerItem key={`${s.title}-${i}`} className={i % 3 === 1 ? "lg:translate-y-10" : ""}>
                <Link
                  href={s.href || "/student-life"}
                  className="group relative block aspect-[3/4] overflow-hidden rounded-[var(--radius-card)]"
                  style={{
                    ...(ss.widthPct < 100 ? { width: `${ss.widthPct}%`, marginInline: "auto" } : {}),
                    ...(ss.heightPx > 0 ? { height: `${ss.heightPx}px`, aspectRatio: "auto" } : {}),
                  }}
                >
                  <SmartImage src={s.image || IMAGES.sports} alt={s.title} fill sizes="(min-width:1024px) 22vw, 50vw" className="transition-transform duration-700 group-hover:scale-110" />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-primary-900/80 to-transparent" />
                  <h3 className="absolute inset-x-0 bottom-0 flex items-center justify-between p-4 text-base text-white sm:text-lg">
                    {s.title}
                    <ArrowUpRight className="size-4 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                  </h3>
                </Link>
              </StaggerItem>
            );
          })}
        </Stagger>
      </Container>
    </Section>
  );
}

export function LatestNews({ articles = [], config }: { articles?: PublicNewsArticle[]; config?: FullHomepageConfig }) {
  if (articles.length === 0) return null;
  const hc = config ?? resolveHomepageConfig();
  const [lead, ...rest] = articles;
  return (
    <Section>
      <Container>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <SectionHeading eyebrow={hc.news_eyebrow} title={hc.news_title} />
          </Reveal>
          <Reveal delay={0.1}>
            <ButtonLink href="/news" variant="outline">
              {hc.news_cta_label || "View all news"} <ArrowRight className="size-4" />
            </ButtonLink>
          </Reveal>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <Reveal>
            <Link href={`/news/${lead.slug}`} className="group block h-full overflow-hidden rounded-[var(--radius-media)] border border-line bg-white transition-shadow hover:shadow-[var(--shadow-lift)]">
              <SmartImage
                src={lead.cover_image || IMAGES.science}
                alt={lead.title}
                fill
                sizes="(min-width:1024px) 50vw, 100vw"
                applyContainerSizing
                wrapperClassName="aspect-[16/10]"
                className="transition-transform duration-700 group-hover:scale-105"
              />
              <div className="p-6 md:p-8">
                <NewsMeta category={lead.category_name} date={lead.published_at} />
                <h3 className="mt-3 text-2xl transition-colors group-hover:text-accent-600">{lead.title}</h3>
                <p className="mt-3 text-muted">{lead.excerpt}</p>
              </div>
            </Link>
          </Reveal>
          <div className="grid gap-6">
            {rest.map((n, i) => (
              <Reveal key={n.slug} delay={0.1 * (i + 1)}>
                <Link href={`/news/${n.slug}`} className="group grid h-full overflow-hidden rounded-[var(--radius-card)] border border-line bg-white transition-shadow hover:shadow-[var(--shadow-lift)] sm:grid-cols-5">
                  <SmartImage
                    src={n.cover_image || IMAGES.classroom}
                    alt={n.title}
                    fill
                    sizes="(min-width:640px) 20vw, 100vw"
                    applyContainerSizing
                    wrapperClassName="aspect-[16/10] sm:col-span-2 sm:aspect-auto"
                    className="transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="p-6 sm:col-span-3">
                    <NewsMeta category={n.category_name} date={n.published_at} />
                    <h3 className="mt-3 text-lg transition-colors group-hover:text-accent-600">{n.title}</h3>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                      Read more <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}

function NewsMeta({ category, date }: { category: string; date: string }) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
      <Badge tone="gold">{category}</Badge>
      <time dateTime={date}>{format(new Date(date), "d MMMM yyyy")}</time>
    </div>
  );
}

export function UpcomingEvents({ events = [], config }: { events?: PublicEvent[]; config?: FullHomepageConfig }) {
  if (events.length === 0) return null;
  const hc = config ?? resolveHomepageConfig();
  return (
    <Section className="bg-white">
      <Container>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <SectionHeading eyebrow={hc.events_eyebrow} title={hc.events_title} />
          </Reveal>
          <Reveal delay={0.1}>
            <ButtonLink href="/events" variant="outline">
              {hc.events_cta_label || "All events"} <ArrowRight className="size-4" />
            </ButtonLink>
          </Reveal>
        </div>
        <Stagger className="mt-12 grid gap-6 md:grid-cols-3">
          {events.map((e) => {
            const d = new Date(e.starts_at);
            return (
              <StaggerItem key={e.slug}>
                <article className="group relative h-full overflow-hidden rounded-[var(--radius-card)] border border-line bg-bg transition-all duration-500 hover:-translate-y-1 hover:bg-white hover:shadow-[var(--shadow-lift)]">
                  <div className="relative">
                    <SmartImage
                      src={e.cover_image || IMAGES.group}
                      alt={e.title}
                      fill
                      sizes="(min-width:768px) 33vw, 100vw"
                      applyContainerSizing
                      wrapperClassName="aspect-[16/10]"
                      className="transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute left-4 top-4 rounded-2xl bg-white px-3 py-2 text-center shadow-[var(--shadow-card)]">
                      <span className="block font-[family-name:var(--font-heading)] text-2xl font-extrabold leading-none text-primary">{format(d, "dd")}</span>
                      <span className="text-xs font-semibold uppercase text-accent-600">{format(d, "MMM")}</span>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="size-4" aria-hidden />
                        <time dateTime={e.starts_at}>{format(d, "EEE, d MMM yyyy")}</time>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-4" aria-hidden />
                        {e.location}
                      </span>
                    </div>
                    <h3 className="mt-3 text-xl">{e.title}</h3>
                    <p className="mt-2 text-muted">{e.summary}</p>
                    <Link href={`/events/${e.slug}`} className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-primary after:absolute after:inset-0 hover:text-accent-600">
                      Read more<span className="sr-only"> about {e.title}</span> <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </article>
              </StaggerItem>
            );
          })}
        </Stagger>
      </Container>
    </Section>
  );
}

export function TestimonialsSection({
  testimonials = [],
  config,
}: {
  testimonials?: PublicTestimonial[];
  config?: FullHomepageConfig;
}) {
  if (testimonials.length === 0) return null;
  const hc = config ?? resolveHomepageConfig();
  return (
    <Section className="bg-bg">
      <Container>
        <Reveal>
          <SectionHeading align="center" eyebrow={hc.testimonials_eyebrow} title={hc.testimonials_title} />
        </Reveal>
        <Stagger className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.slice(0, 6).map((t) => (
            <StaggerItem key={t.id}>
              <article className="flex h-full flex-col justify-between rounded-[var(--radius-card)] border border-line bg-white p-7 shadow-[var(--shadow-soft)]">
                <div>
                  <Quote className="size-8 text-accent" aria-hidden />
                  <blockquote className="mt-4 text-ink leading-relaxed">“{t.quote}”</blockquote>
                </div>
                <div className="mt-6 flex items-center gap-3 border-t border-line pt-4">
                  {t.photo_url ? (
                    (() => {
                      const ts = parseImageStyle(t.photo_url);
                      return (
                        <div
                          className="relative size-11 shrink-0 overflow-hidden rounded-full border border-line"
                          style={ts.heightPx > 0 ? { width: `${ts.heightPx}px`, height: `${ts.heightPx}px` } : undefined}
                        >
                          <SmartImage src={t.photo_url} alt={t.author_name} fill sizes="88px" />
                        </div>
                      );
                    })()
                  ) : (
                    <div className="grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                      <UserRound className="size-5" aria-hidden />
                    </div>
                  )}
                  <div>
                    <p className="font-[family-name:var(--font-heading)] text-sm font-bold text-primary">{t.author_name}</p>
                    <p className="text-xs text-muted">{t.author_role}</p>
                  </div>
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </Section>
  );
}

export function AdmissionCTA({ config }: { config?: FullHomepageConfig }) {
  const hc = config ?? resolveHomepageConfig();
  const ctaStyle = parseImageStyle(hc.cta_image || IMAGES.group);
  return (
    <Section>
      <Container>
        <Reveal
          className="relative isolate overflow-hidden rounded-[2rem] bg-primary px-6 py-14 sm:px-12 md:py-20 lg:px-20"
          style={ctaStyle.heightPx > 0 ? { minHeight: `${ctaStyle.heightPx}px` } : undefined}
        >
          <SmartImage src={hc.cta_image || IMAGES.group} alt="" fill sizes="100vw" className="-z-20 opacity-25" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-primary via-primary/95 to-primary/60" />
          <div aria-hidden className="absolute -right-24 -top-24 -z-10 size-72 rounded-full border-[40px] border-accent/15" />
          <div className="grid items-center gap-10 lg:grid-cols-5">
            <div className="lg:col-span-3">
              {hc.cta_eyebrow && <Eyebrow light>{hc.cta_eyebrow}</Eyebrow>}
              <h2 className="mt-4 text-white">{hc.cta_heading}</h2>
              {hc.cta_description && <p className="mt-4 max-w-xl text-lg text-white/75">{hc.cta_description}</p>}
              {hc.cta_bullets.length > 0 && (
                <ul className="mt-6 grid gap-2 text-white/85 sm:grid-cols-2">
                  {hc.cta_bullets.map((t) => (
                    <li key={t} className="flex items-center gap-2">
                      <span className="size-1.5 rounded-full bg-accent" aria-hidden />
                      {t}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-2 lg:flex-col lg:items-end">
              {hc.cta_btn1_label && (
                <ButtonLink href={hc.cta_btn1_href || "/admissions/apply"} variant="gold" size="lg" className="lg:w-64">
                  {hc.cta_btn1_label} <ArrowRight className="size-4" />
                </ButtonLink>
              )}
              {hc.cta_btn2_label && (
                <ButtonLink href={hc.cta_btn2_href || "/contact"} variant="ghostLight" size="lg" className="lg:w-64">
                  {hc.cta_btn2_label}
                </ButtonLink>
              )}
            </div>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
