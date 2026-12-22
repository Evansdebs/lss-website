import { ButtonLink } from "@/components/ui/button";
import { Container, Section } from "@/components/ui/primitives";
import { getWebsiteSettings } from "@/lib/data/public";

export default async function NotFound() {
  const settings = await getWebsiteSettings();
  const title = settings.error_pages?.title_404?.trim() || "Page Not Found";
  const message =
    settings.error_pages?.message_404?.trim() ||
    "Sorry, the page you are looking for does not exist or may have been moved.";

  return (
    <main id="main">
      <Section className="bg-bg">
        <Container className="max-w-xl py-16 text-center">
          <p className="font-[family-name:var(--font-heading)] text-6xl font-extrabold text-accent-600">404</p>
          <h1 className="mt-4 text-3xl text-primary md:text-4xl">{title}</h1>
          <p className="mt-3 text-muted">{message}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/" variant="primary">Return Home</ButtonLink>
            <ButtonLink href="/contact" variant="outline">Contact School Office</ButtonLink>
          </div>
        </Container>
      </Section>
    </main>
  );
}
