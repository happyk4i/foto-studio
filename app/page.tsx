import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Studios from "@/components/Studios";
import {
  Faq,
  FinalCta,
  Footer,
  HowItWorks,
  Testimonials,
  TrustStrip,
  UseCases,
  ValueProp,
} from "@/components/Sections";

export default function Page() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <TrustStrip />
        <UseCases />
        <HowItWorks />
        <Studios />
        <ValueProp />
        <Testimonials />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
