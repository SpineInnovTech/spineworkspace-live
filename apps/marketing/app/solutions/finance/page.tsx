import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { FinanceIndustryContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Finance | IntegrateWise Solutions",
  description:
    "Revenue, risk, collections, cash — the financial picture that finance leaders actually need to run the business.",
  alternates: { canonical: "/solutions/finance" },
  openGraph: {
    title: "Finance | IntegrateWise Solutions",
    description:
      "Revenue, risk, collections, cash — the financial picture that finance leaders actually need to run the business.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise" }],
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
        <FinanceIndustryContent />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
