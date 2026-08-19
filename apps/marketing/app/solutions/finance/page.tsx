import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinanceContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Finance & Commercial Ops | Spine Workspace by IntegrateWise",
  description:
    "Compliance embedded in every transaction flow. Burn rate, runway, invoicing, and revenue recognition governed, reconciled, and audit-ready by design.",
  alternates: { canonical: "/solutions/finance" },
  openGraph: {
    title: "Finance & Commercial Ops | Spine Workspace",
    description:
      "Real-time burn, runway, invoice reconciliation, and risk-classified approvals over the Adaptive Spine.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Spine Workspace Finance" }],
  },
};

export default function FinancePage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://integratewise.ai" },
          { name: "Solutions", url: "https://integratewise.ai/solutions" },
          { name: "Finance", url: "https://integratewise.ai/solutions/finance" },
        ]}
      />
      <Header />
      <main id="main">
        <FinanceContent />
      </main>
      <Footer />
    </div>
  );
}
