import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { CampaignsContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Campaign Management | SpineWorkspace",
  description:
    "Plan, execute, and measure campaigns across channels with full cross-system context.",
  alternates: { canonical: "/solutions/campaigns" },
  openGraph: {
    title: "Campaign Management | SpineWorkspace",
    description:
      "Plan, execute, and measure campaigns across channels with full cross-system context.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "SpineWorkspace" }],
  },
};

export default function CampaignsPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://spineworkspace.ai" },
          { name: "Solutions", url: "https://spineworkspace.ai/solutions" },
          { name: "Campaigns", url: "https://spineworkspace.ai/solutions/campaigns" },
        ]}
      />
      <Header />
      <main id="main">
        <CampaignsContent />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
