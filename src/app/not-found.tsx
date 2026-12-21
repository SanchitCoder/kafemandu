import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Arch } from "@/components/ui/Photo";
import { Container, Section } from "@/components/ui/Section";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <Section tone="cream" className="!py-16 lg:!py-24">
      <Container className="grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="eyebrow mb-4">Error 404</p>
          <h1 className="text-display-xl text-accent">This table isn&rsquo;t on our floor plan.</h1>
          <p className="mt-6 max-w-xl text-xl">The page you were looking for has moved or never existed. The menu and a table are both easy to find.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/menu" size="lg">View menu</ButtonLink>
            <ButtonLink href="/reserve" variant="secondary" size="lg">Reserve a table</ButtonLink>
            <ButtonLink href="/" variant="secondary" size="lg">Home</ButtonLink>
          </div>
        </div>
        <div className="lg:col-span-5"><Arch name="interior-sunlit" sizes="(min-width: 1024px) 28rem, 80vw" className="mx-auto w-full max-w-sm" /></div>
      </Container>
    </Section>
  );
}
