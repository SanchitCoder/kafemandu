import { LocationsExplorer } from "@/components/locations/LocationsExplorer";
import { OutletPanel } from "@/components/locations/OutletPanel";
import { JsonLd } from "@/components/ui/JsonLd";
import { Container, Section } from "@/components/ui/Section";
import { outlets, outletList, type OutletSlug } from "@/content/outlets";
import { getPublicConfig } from "@/lib/env";
import { breadcrumbLd, outletLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Locations: Kathmandu and Pokhara",
  description: "Find KAFEMANDU in Kathmandu and Pokhara: address, opening hours, phone, WhatsApp, map and directions.",
  path: "/locations",
  ogTitle: "Kathmandu and Pokhara",
});

export default function LocationsPage() {
  const cfg = getPublicConfig();
  const panels = Object.fromEntries(outletList.map((o) => [o.slug, <OutletPanel key={o.slug} outlet={o} whatsapp={cfg.whatsapp[o.slug]} />])) as Record<OutletSlug, React.ReactNode>;
  return (
    <>
      <Section tone="cream" className="!pb-24">
        <Container>
          <p className="eyebrow mb-4">Locations</p>
          <h1 className="text-display-xl max-w-4xl text-accent">Two cities, one table.</h1>
          <p className="mt-6 mb-10 max-w-2xl text-xl text-fg-muted">Choose Kathmandu or Pokhara to see hours, the phone number and a map. Your choice carries through to reservations.</p>
        </Container>
        <Container><LocationsExplorer panels={panels} /></Container>
      </Section>
      <JsonLd data={[...Object.values(outlets).map(outletLd), breadcrumbLd([{ name: "Locations", path: "/locations" }])]} />
    </>
  );
}
