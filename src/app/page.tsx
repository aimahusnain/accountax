import Hero from "@/components/hero";
import { LaunchOverview } from "@/components/launch-overview";
import { TestimonialSection } from "@/components/testimonial-section";
import { FAQSection } from "@/components/faq-section";
import { PricingPlan } from "@/components/pricing-plan";
import { ContactSection } from "@/components/contact-section";
import { redirectIfAuthed } from "@/lib/require-guest";

export const instant = false;

export default async function Home() {
  await redirectIfAuthed()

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
