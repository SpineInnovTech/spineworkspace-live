import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { BusinessIntelligenceContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Business Intelligence | SpineWorkspace",
  description:
    "Unified analytics across every system. See the real numbers, not the spreadsheet approximations.",
  alternates: { canonical: "/solutions/business-intelligence" },
  openGraph: {
    title: "Business Intelligence | SpineWorkspace",
    description:
      "Unified analytics across every system. See the real numbers, not the spreadsheet approximations.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "SpineWorkspace" }],
  },
};

export default function BusinessIntelligencePage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://spineworkspace.ai" },
          { name: "Solutions", url: "https://spineworkspace.ai/solutions" },
          {
            name: "Business Intelligence",
            url: "https://spineworkspace.ai/solutions/business-intelligence",
          },
        ]}
      />
      <Header />
      <main id="main">
        <BusinessIntelligenceContent />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
