import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { MarketingContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Marketing & Campaign Ops | Spine Workspace by IntegrateWise",
  description:
    "Campaign orchestration without the tool sprawl. Cross-channel campaign timeline, revenue-connected attribution, and governed content publishing.",
  alternates: { canonical: "/solutions/marketing" },
  openGraph: {
    title: "Marketing & Campaign Ops | Spine Workspace",
    description:
      "Campaign orchestration without tool sprawl. Connect campaign performance to revenue context over the Adaptive Spine.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Spine Workspace" }],
  },
};

export default function MarketingPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://integratewise.ai" },
          { name: "Solutions", url: "https://integratewise.ai/solutions" },
          { name: "Marketing", url: "https://integratewise.ai/solutions/marketing" },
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
