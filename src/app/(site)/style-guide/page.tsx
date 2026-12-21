import type { Metadata } from "next";
import { GraduationCap, ShieldCheck, Sparkles } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge, Breadcrumbs, Card, Container, SampleBadge, Section, SectionHeading, Skeleton } from "@/components/ui/primitives";
import { FormField, Input, Select, Textarea } from "@/components/ui/form-controls";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/reveal";
import { CountUp } from "@/components/animations/count-up";

export const metadata: Metadata = { title: "Design System", robots: { index: false } };

const swatches = [
  ["Primary", "bg-primary", "#102A43"],
  ["Accent", "bg-accent", "#D4AF37"],
  ["Background", "bg-bg border border-line", "#F7F9FC"],
  ["Surface", "bg-surface border border-line", "#FFFFFF"],
  ["Text", "bg-ink", "#243447"],
  ["Muted", "bg-muted", "#64748B"],
];

export default function StyleGuide() {
  return (
    <main id="main">
      <div className="bg-primary py-16 text-white md:py-24">
        <Container>
          <Breadcrumbs light items={[{ label: "Home", href: "/" }, { label: "Design System" }]} />
          <h1 className="mt-6 text-white">Design System</h1>
          <p className="mt-4 max-w-xl text-lg text-white/75">Tokens, typography and primitives for the school website.</p>
        </Container>
      </div>

      <Section>
        <Container className="space-y-20">
          <div>
            <SectionHeading eyebrow="Tokens" title="Colour palette" />
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {swatches.map(([n, c, h]) => (
                <div key={n}>
                  <div className={`h-24 rounded-2xl ${c}`} />
                  <p className="mt-2 text-sm font-semibold text-primary">{n}</p>
                  <p className="text-xs text-muted">{h}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <SectionHeading eyebrow="Typography" title="Plus Jakarta Sans & Inter" />
            <h1>Heading One</h1>
            <h2>Heading Two</h2>
            <h3>Heading Three</h3>
            <p className="max-w-2xl text-lg text-muted">Body text in Inter. Readable, calm and consistent across every screen size, from 320px phones to large desktop displays.</p>
          </div>

          <div>
            <SectionHeading eyebrow="Actions" title="Buttons & badges" />
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button>Primary</Button>
              <Button variant="gold">Apply Now</Button>
              <Button variant="outline">Outline</Button>
              <ButtonLink href="/" variant="ghost">Ghost link</ButtonLink>
              <div className="rounded-full bg-primary p-2"><Button variant="ghostLight">On dark</Button></div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Badge>Navy</Badge><Badge tone="gold">Gold</Badge><Badge tone="muted">Muted</Badge><SampleBadge />
            </div>
          </div>

          <div>
            <SectionHeading eyebrow="Surfaces" title="Cards with motion" />
            <Stagger className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[{ i: GraduationCap, t: "Academic excellence" }, { i: ShieldCheck, t: "Safe environment" }, { i: Sparkles, t: "Holistic growth" }].map(({ i: Icon, t }) => (
                <StaggerItem key={t}>
                  <Card className="h-full">
                    <div className="grid size-12 place-items-center rounded-xl bg-accent-100 text-primary"><Icon className="size-6" /></div>
                    <h3 className="mt-5 text-xl">{t}</h3>
                    <p className="mt-2 text-muted">Supporting description text for this feature card.</p>
                  </Card>
                </StaggerItem>
              ))}
            </Stagger>
          </div>

          <Reveal className="grid gap-6 rounded-[var(--radius-media)] bg-primary p-8 text-center text-white sm:grid-cols-3 md:p-12">
            {[[1200, "+", "Students"], [85, "", "Teachers"], [25, "+", "Years"]].map(([n, s, l]) => (
              <div key={l as string}>
                <p className="font-[family-name:var(--font-heading)] text-4xl font-bold text-accent md:text-5xl"><CountUp to={n as number} suffix={s as string} /></p>
                <p className="mt-1 text-white/75">{l} <SampleBadge className="ml-1" /></p>
              </div>
            ))}
          </Reveal>

          <div className="grid gap-12 lg:grid-cols-2">
            <div className="space-y-5">
              <SectionHeading eyebrow="Forms" title="Form controls" />
              <FormField id="n" label="Full name" required><Input id="n" placeholder="e.g. Ama Mensah" /></FormField>
              <FormField id="c" label="Class applying for" error="Please choose a class"><Select id="c" aria-invalid="true"><option>Select…</option></Select></FormField>
              <FormField id="m" label="Message" hint="Max 1000 characters"><Textarea id="m" /></FormField>
            </div>
            <div className="space-y-4">
              <SectionHeading eyebrow="Loading" title="Skeletons" />
              <Skeleton className="h-48 w-full" /><Skeleton className="h-5 w-2/3" /><Skeleton className="h-5 w-1/2" />
            </div>
          </div>
        </Container>
      </Section>
    </main>
  );
}
