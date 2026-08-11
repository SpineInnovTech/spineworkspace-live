import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { RetailContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Retail & Ecommerce | IntegrateWise Solutions",
  description:
    "Stock, orders, returns, support — every signal connected so teams act before problems become complaints.",
  alternates: { canonical: "/solutions/retail" },
  openGraph: {
    title: "Retail & Ecommerce | IntegrateWise Solutions",
    description:
      "Stock, orders, returns, support — every signal connected so teams act before problems become complaints.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise" }],
  },
};

export default function RetailPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://www.spineworkspace.com" },
          { name: "Solutions", url: "https://www.spineworkspace.com/solutions" },
          { name: "Retail", url: "https://www.spineworkspace.com/solutions/retail" },
        ]}
      />
      <Header />
      <main id="main">
        <RetailContent />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
