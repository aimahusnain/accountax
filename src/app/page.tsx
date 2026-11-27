import Hero from "@/components/hero";
import { LaunchOverview } from "@/components/launch-overview";
import { TestimonialSection } from "@/components/testimonial-section";
import { FAQSection } from "@/components/faq-section";
import { ContactSection } from "@/components/contact-section";
import { PricingPlan } from "@/components/pricing-plan";

export default function Home() {
  return (
    <div>
      <Hero />
      <LaunchOverview />
      <TestimonialSection />
      <FAQSection />
      <PricingPlan />
      <ContactSection />
    </div>
  );
}
