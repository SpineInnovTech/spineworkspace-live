import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { PlatformContent } from "./content";
import { PlatformFAQ } from "./faq";
import { StatsBar } from "@/components/stats-bar";
import { BentoShowcase } from "@/components/bento-showcase";
import { ComparisonSection } from "@/components/comparison-section";
import { TestimonialsSection } from "@/components/testimonials-section";
import { PlatformStickyScroll } from "./sticky-sections";
import { BreadcrumbJsonLd, SoftwareApplicationJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Platform — The Adaptive Spine | IntegrateWise",
  description:
    "The Self-Organizing Workspace Platform. Human and AI collaborative work over the Adaptive Spine, empowered by One Auth Connectivity, Capability Fabric, and Continuity Platform via Loop.",
  alternates: { canonical: "/platform" },
  openGraph: {
    title: "Platform — The Adaptive Spine | IntegrateWise",
    description:
      "The Self-Organizing Workspace Platform. Human and AI collaborative work over the Adaptive Spine, empowered by One Auth Connectivity, Capability Fabric, and Continuity Platform via Loop.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise" }],
  },
};

export default function PlatformPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <SoftwareApplicationJsonLd />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://www.spineworkspace.com" },
          { name: "Platform", url: "https://www.spineworkspace.com/platform" },
        ]}
      />
      <Header />
      <main id="main">
        <PlatformContent />
        <StatsBar />
        <PlatformStickyScroll />
        <BentoShowcase
          tag="The Workspace"
          heading="See it all. Act on what matters."
          subheading="The Workspace shows your accounts. The Cognitive Layer surfaces what you'd miss."
        />
        <ComparisonSection />
        <TestimonialsSection />
        <PlatformFAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
