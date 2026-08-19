import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { CustomerSuccessRoleContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Customer Success & TAM | Spine Workspace by IntegrateWise",
  description:
    "Proactive retention. Not reactive firefighting. Account health signals, renewal matrix, Twin-assembled QBRs, and governed escalation queues.",
  alternates: { canonical: "/solutions/customer-success" },
  openGraph: {
    title: "Customer Success & TAM | Spine Workspace",
    description:
      "Every account's health, usage, risk, and renewal timeline assembled in one success workspace over the Adaptive Spine.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Spine Workspace" }],
  },
};

export default function CustomerSuccessRolePage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://integratewise.ai" },
          { name: "Solutions", url: "https://integratewise.ai/solutions" },
          { name: "Customer Success", url: "https://integratewise.ai/solutions/customer-success" },
        ]}
      />
      <Header />
      <main id="main">
        <CustomerSuccessRoleContent />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
