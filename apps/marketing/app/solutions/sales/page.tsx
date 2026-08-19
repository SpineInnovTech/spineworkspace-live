import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { SalesContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Sales & Revenue Pipeline | Spine Workspace by IntegrateWise",
  description:
    "A sales workspace that never loses context between stages. Live pipeline risk signals, Account 360, and approval-gated outreach.",
  alternates: { canonical: "/solutions/sales" },
  openGraph: {
    title: "Sales & Revenue Pipeline | Spine Workspace",
    description:
      "A sales workspace that never loses context between stages. Close faster with full context over the Adaptive Spine.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Spine Workspace" }],
  },
};

export default function SalesPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://integratewise.ai" },
          { name: "Solutions", url: "https://integratewise.ai/solutions" },
          { name: "Sales", url: "https://integratewise.ai/solutions/sales" },
        ]}
      />
      <Header />
      <main id="main">
        <SalesContent />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
