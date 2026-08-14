import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { MarketingContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Marketing Teams | SpineWorkspace",
  description:
    "Campaign performance across every channel. See what's working, what's wasted, and what to do next.",
  alternates: { canonical: "/solutions/marketing" },
  openGraph: {
    title: "Marketing Teams | SpineWorkspace",
    description:
      "Campaign performance across every channel. See what's working, what's wasted, and what to do next.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "SpineWorkspace" }],
  },
};

export default function MarketingPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://spineworkspace.ai" },
          { name: "Solutions", url: "https://spineworkspace.ai/solutions" },
          { name: "Marketing", url: "https://spineworkspace.ai/solutions/marketing" },
        ]}
      />
      <Header />
      <main id="main">
        <MarketingContent />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
