import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { ApprovalGateTwinContent } from "./content";
import { ApprovalStickyScroll, ApprovalGather } from "./sticky-sections";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Approval Gate & Twin in Action | IntegrateWise Product",
  description:
    "AI proposes, you approve. Governed approval queues, tiered routing, Twin scoring, and 24-hour rollback.",
  alternates: { canonical: "/product/approval-gate-twin" },
  openGraph: {
    title: "Approval Gate & Twin in Action | IntegrateWise Product",
    description:
      "AI proposes, you approve. Governed approval queues, tiered routing, Twin scoring, and 24-hour rollback.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise" }],
  },
};

export default function ApprovalGateTwinPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://www.spineworkspace.com" },
          { name: "Product", url: "https://www.spineworkspace.com/product" },
          {
            name: "Approval Gate & Twin",
            url: "https://www.spineworkspace.com/product/approval-gate-twin",
          },
        ]}
      />
      <Header />
      <main id="main">
        <ApprovalGateTwinContent />
        <ApprovalStickyScroll />
        <ApprovalGather />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
