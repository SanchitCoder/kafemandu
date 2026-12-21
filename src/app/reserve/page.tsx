import { ReservationForm } from "@/components/forms/ReservationForm";
import { CityFromQuery } from "@/components/layout/CityFromQuery";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import { Container, Section } from "@/components/ui/Section";
import { ReserveAside } from "@/components/locations/ReserveAside";
import { breadcrumbLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Reserve a table",
  description: "Request a table at KAFEMANDU in Kathmandu or Pokhara: choose the outlet, date, time and party size. We will confirm by phone, email or WhatsApp.",
  path: "/reserve",
  ogTitle: "Reserve your table",
});

export default function ReservePage() {
  return (
    <>
      <CityFromQuery />
      <PageHero eyebrow="Reserve" title="Reserve your table." body="Choose the city, the day and the time. We will confirm your table by phone, email or WhatsApp." />
      <Section tone="white" className="!pt-16 lg:!pt-20">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7"><ReservationForm /></div>
          <aside className="lg:col-span-5" aria-label="Outlet details"><ReserveAside /></aside>
        </Container>
      </Section>
      <JsonLd data={breadcrumbLd([{ name: "Reserve a table", path: "/reserve" }])} />
    </>
  );
}
