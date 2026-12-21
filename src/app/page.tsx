import { Hero } from "@/components/home/Hero";
import { DayStory } from "@/components/home/DayStory";
import { CitiesBand, FeaturedPlates, FranchiseAndCareers, GalleryStrip, NewsletterBand, UspBand } from "@/components/home/HomeSections";
import { Container, Section, SectionHead } from "@/components/ui/Section";
import { LiteVideo } from "@/components/ui/LiteVideo";
import { site } from "@/content/site";

export default function HomePage() {
  return (
    <>
      <Hero />
      <DayStory />
      <UspBand />
      <FeaturedPlates />
      <CitiesBand />
      <GalleryStrip />
      {site.video && (
        <Section tone="cream" className="!pt-0">
          <Container><SectionHead title="See the table" /><LiteVideo className="mt-10" /></Container>
        </Section>
      )}
      <NewsletterBand />
      <FranchiseAndCareers />
    </>
  );
}
