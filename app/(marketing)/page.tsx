import { FeaturedStudios } from "@/components/organisms/featured-studios";
import { FaqAccordion } from "@/components/organisms/faq-accordion";
import { FinalCta } from "@/components/organisms/final-cta";
import { HeroSection } from "@/components/organisms/hero-section";
import { HowItWorks } from "@/components/organisms/how-it-works";
import { Testimonials } from "@/components/organisms/testimonials";
import { TrustStrip } from "@/components/organisms/trust-strip";
import { UseCaseGrid } from "@/components/organisms/use-case-grid";
import { ValueProposition } from "@/components/organisms/value-proposition";
import { SEED_STUDIOS } from "@/lib/seed";

export default function HomePage() {
  // P3: ganti dengan listFeaturedStudios() dari Supabase.
  return (
    <>
      <HeroSection />
      <TrustStrip />
      <UseCaseGrid />
      <HowItWorks />
      <FeaturedStudios studios={SEED_STUDIOS} />
      <ValueProposition />
      <Testimonials />
      <FaqAccordion />
      <FinalCta />
    </>
  );
}
