import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, Award, BookOpen, Brain, Calculator, CalendarDays, Compass, FlaskConical, Globe, GraduationCap, Handshake,
  Heart, Lightbulb, Music, Palette, Scale, ShieldCheck, Sparkles, Star, Target, Trophy, UserRound, Users,
} from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/reveal";
import { ButtonLink } from "@/components/ui/button";
import { Badge, Container, Eyebrow, Section, SectionHeading } from "@/components/ui/primitives";
import { SmartImage } from "@/components/ui/smart-image";

export const ICONS = {
  Award, BookOpen, Brain, Calculator, CalendarDays, Compass, FlaskConical, Globe, GraduationCap, Handshake, Heart, Lightbulb,
  Music, Palette, Scale, ShieldCheck, Sparkles, Star, Target, Trophy, Users,
};
export type IconName = keyof typeof ICONS;

export type Block =
  | { type: "split"; eyebrow?: string; heading: string; body: string[]; image: string; imageAlt: string; reverse?: boolean; sample?: boolean }
  | { type: "cards"; eyebrow?: string; heading: string; description?: string; items: { title: string; text: string; icon?: IconName }[]; columns?: 2 | 3 | 4 }
  | { type: "list"; eyebrow?: string; heading: string; description?: string; items: string[] }
  | { type: "timeline"; eyebrow?: string; heading: string; items: { label: string; title: string; text: string }[]; sample?: boolean }
  | { type: "people"; eyebrow?: string; heading: string; description?: string; items: { name?: string; role: string; photo?: string; bio?: string; group?: string }[] }
  | { type: "quote"; quote: string; author: string; sample?: boolean }
  | { type: "table"; eyebrow?: string; heading: string; columns: string[]; rows: string[][]; note?: string; sample?: boolean }
  | { type: "links"; eyebrow?: string; heading: string; items: { title: string; text: string; href: string; image: string }[] }
  | { type: "notice"; heading: string; text: string }
  | { type: "prose"; eyebrow?: string; heading: string; body: string[] }
  | { type: "cta"; heading: string; text: string; primaryLabel?: string; primaryHref?: string; secondaryLabel?: string; secondaryHref?: string };

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        const bg = i % 2 === 0 ? "bg-white" : "bg-bg";
        return <BlockView key={i} block={b} bg={bg} />;
      })}
    </>
  );
}

function Head({ eyebrow, heading, description }: { eyebrow?: string; heading: string; description?: string; sample?: boolean }) {
  return (
    <Reveal>
      <SectionHeading eyebrow={eyebrow} title={heading} description={description} />
    </Reveal>
  );
}

function BlockView({ block: b, bg }: { block: Block; bg: string }) {
  switch (b.type) {
    case "split":
      return (
        <Section className={bg}>
          <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
            <Reveal className={b.reverse ? "lg:order-2" : ""}>
              <SmartImage
                src={b.image}
                alt={b.imageAlt}
                fill
                sizes="(min-width:1024px) 50vw, 100vw"
                applyContainerSizing
                wrapperClassName="aspect-[4/3] rounded-[var(--radius-media)] shadow-[var(--shadow-card)]"
              />
            </Reveal>
            <Reveal delay={0.1}>
              {b.eyebrow && <Eyebrow>{b.eyebrow}</Eyebrow>}
              <h2 className="mt-4">{b.heading}</h2>
              <div className="mt-6 space-y-4 text-lg text-muted">{b.body.map((p, k) => <p key={k}>{p}</p>)}</div>
            </Reveal>
          </Container>
        </Section>
      );
    case "cards": {
      const cols = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }[b.columns ?? 3];
      return (
        <Section className={bg}>
          <Container>
            <Head {...b} />
            <Stagger className={`mt-12 grid gap-5 ${cols}`}>
              {b.items.map((it) => {
                const Icon = ICONS[it.icon ?? "Star"];
                return (
                  <StaggerItem key={it.title}>
                    <article className="group h-full rounded-[var(--radius-card)] border border-line bg-white p-7 transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]">
                      <div className="grid size-12 place-items-center rounded-xl bg-accent-100 text-primary transition-colors duration-500 group-hover:bg-primary group-hover:text-accent"><Icon className="size-6" aria-hidden /></div>
                      <h3 className="mt-5 text-xl">{it.title}</h3>
                      <p className="mt-2 text-muted">{it.text}</p>
                    </article>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </Container>
        </Section>
      );
    }
    case "list":
      return (
        <Section className={bg}>
          <Container className="grid gap-10 lg:grid-cols-3">
            <Head {...b} />
            <Stagger className="grid gap-3 sm:grid-cols-2 lg:col-span-2">
              {b.items.map((it) => (
                <StaggerItem key={it}>
                  <div className="flex h-full items-start gap-3 rounded-xl border border-line bg-white p-4">
                    <span className="mt-2 size-2 shrink-0 rounded-full bg-accent" aria-hidden />
                    <span className="text-ink">{it}</span>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </Container>
        </Section>
      );
    case "timeline":
      return (
        <Section className={bg}>
          <Container className="max-w-4xl">
            <Head {...b} />
            <ol className="relative mt-12 space-y-10 border-l-2 border-line pl-8 md:pl-12">
              {b.items.map((it, k) => (
                <Reveal key={k} delay={k * 0.05}>
                  <li className="relative">
                    <span className="absolute -left-[2.6rem] top-1 grid size-5 place-items-center rounded-full border-4 border-white bg-accent shadow md:-left-[3.6rem]" aria-hidden />
                    <Badge tone="gold">{it.label}</Badge>
                    <h3 className="mt-3 text-xl">{it.title}</h3>
                    <p className="mt-2 text-muted">{it.text}</p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </Container>
        </Section>
      );
    case "people":
      if (b.items.length === 0) return null;
      return (
        <Section className={bg}>
          <Container>
            <Head {...b} />
            <Stagger className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
              {b.items.map((p, k) => (
                <StaggerItem key={k}>
                  <article className="group h-full overflow-hidden rounded-[var(--radius-card)] border border-line bg-white text-center transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]">
                    {p.photo ? (
                      <SmartImage
                        src={p.photo}
                        alt={p.name || p.role}
                        fill
                        sizes="(min-width:1024px) 25vw, 50vw"
                        applyContainerSizing
                        wrapperClassName="aspect-square bg-bg"
                      />
                    ) : (
                      <div className="grid aspect-square place-items-center bg-gradient-to-br from-primary/5 to-accent/15">
                        <UserRound className="size-16 text-primary/30" aria-hidden />
                      </div>
                    )}
                    <div className="p-4 sm:p-5">
                      {p.name && <h3 className="text-base sm:text-lg">{p.name}</h3>}
                      <p className={p.name ? "mt-1 text-sm font-medium text-accent-600" : "font-semibold text-primary"}>{p.role}</p>
                      {p.bio && <p className="mt-2 text-xs text-muted">{p.bio}</p>}
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </Stagger>
          </Container>
        </Section>
      );
    case "quote":
      return (
        <Section className="bg-primary">
          <Container className="max-w-4xl text-center">
            <Reveal>
              <span className="font-[family-name:var(--font-heading)] text-7xl leading-none text-accent" aria-hidden>“</span>
              <blockquote className="font-[family-name:var(--font-heading)] text-2xl font-medium leading-relaxed text-white md:text-3xl">{b.quote}</blockquote>
              {b.author && <p className="mt-6 text-white/70">— {b.author}</p>}
            </Reveal>
          </Container>
        </Section>
      );
    case "table":
      return (
        <Section className={bg}>
          <Container>
            <Head {...b} />
            <Reveal className="mt-10 overflow-x-auto rounded-[var(--radius-card)] border border-line bg-white">
              <table className="w-full min-w-[36rem] text-left">
                <thead className="bg-primary text-white">
                  <tr>{b.columns.map((c) => <th key={c} scope="col" className="px-5 py-4 text-sm font-semibold">{c}</th>)}</tr>
                </thead>
                <tbody>
                  {b.rows.map((r, k) => (
                    <tr key={k} className="border-t border-line even:bg-bg">
                      {r.map((c, j) => <td key={j} className={`px-5 py-4 ${j === 0 ? "font-semibold text-primary" : "text-muted"}`}>{c}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Reveal>
            {b.note && <p className="mt-4 text-sm text-muted">{b.note}</p>}
          </Container>
        </Section>
      );
    case "links":
      return (
        <Section className={bg}>
          <Container>
            <Head {...b} />
            <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {b.items.map((l) => (
                <StaggerItem key={l.href}>
                  <Link href={l.href} className="group block h-full overflow-hidden rounded-[var(--radius-card)] border border-line bg-white transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]">
                    <SmartImage
                      src={l.image}
                      alt=""
                      fill
                      sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                      applyContainerSizing
                      wrapperClassName="aspect-[16/10]"
                      className="transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="p-6">
                      <h3 className="flex items-center justify-between gap-2 text-xl">{l.title}<ArrowUpRight className="size-5 shrink-0 text-accent-600 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden /></h3>
                      <p className="mt-2 text-muted">{l.text}</p>
                    </div>
                  </Link>
                </StaggerItem>
              ))}
            </Stagger>
          </Container>
        </Section>
      );
    case "notice":
      return (
        <Section className={`${bg} !py-12`}>
          <Container>
            <div className="rounded-[var(--radius-card)] border border-dashed border-accent-600/50 bg-accent-100/40 p-6 md:p-8">
              <h2 className="text-xl md:text-2xl">{b.heading}</h2>
              <p className="mt-2 text-muted">{b.text}</p>
            </div>
          </Container>
        </Section>
      );
    case "prose":
      return (
        <Section className={bg}>
          <Container className="max-w-3xl space-y-4">
            {b.eyebrow && <Eyebrow>{b.eyebrow}</Eyebrow>}
            {b.heading && <h2 className="text-2xl text-primary md:text-3xl">{b.heading}</h2>}
            <div className="space-y-4 whitespace-pre-line text-base leading-relaxed text-muted md:text-lg">
              {b.body.map((p, k) => <p key={k}>{p}</p>)}
            </div>
          </Container>
        </Section>
      );
    case "cta":
      return (
        <Section className={bg}>
          <Container>
            <Reveal className="flex flex-col items-start justify-between gap-6 rounded-[var(--radius-media)] bg-primary p-8 md:flex-row md:items-center md:p-12">
              <div>
                <h2 className="text-2xl text-white md:text-3xl">{b.heading}</h2>
                <p className="mt-2 max-w-xl text-white/75">{b.text}</p>
              </div>
              <div className="flex flex-col gap-3 xs:flex-row">
                <ButtonLink href={b.primaryHref || "/admissions/apply"} variant="gold">{b.primaryLabel || "Apply Now"} <ArrowRight className="size-4" /></ButtonLink>
                <ButtonLink href={b.secondaryHref || "/contact"} variant="ghostLight">{b.secondaryLabel || "Contact Us"}</ButtonLink>
              </div>
            </Reveal>
          </Container>
        </Section>
      );
  }
}
