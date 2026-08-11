import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinanceContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Finance — Revenue, Risk, Cash Clarity | IntegrateWise",
  description:
    "ARR waterfall, ASC 606 compliance, bank reconciliation — the financial picture that finance leaders actually need to run the business.",
  alternates: { canonical: "/solutions/finance" },
  openGraph: {
    title: "Finance — Revenue, Risk, Cash Clarity | IntegrateWise",
    description:
      "ARR waterfall, ASC 606 compliance, bank reconciliation — the financial picture that finance leaders actually need to run the business.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise Finance" }],
  },
};

export default function FinancePage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://www.spineworkspace.com" },
          { name: "Solutions", url: "https://www.spineworkspace.com/solutions" },
          { name: "Finance", url: "https://www.spineworkspace.com/solutions/finance" },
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
