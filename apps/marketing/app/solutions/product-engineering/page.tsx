import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { BreadcrumbJsonLd } from "@/components/structured-data";
import { ProductEngineeringContent } from "./content";

export const metadata: Metadata = {
  title: "Product & Engineering | IntegrateWise",
  description:
    "Roadmap, customer evidence, delivery risk, incidents, and release outcomes in one governed workspace.",
  alternates: { canonical: "/solutions/product-engineering" },
  openGraph: {
    title: "Product & Engineering | IntegrateWise",
    description:
      "Roadmap, customer evidence, delivery risk, incidents, and release outcomes in one governed workspace.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise" }],
  },
};

export default function ProductEngineeringPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://integratewise.ai" },
          { name: "Solutions", url: "https://integratewise.ai/solutions" },
          {
            name: "Product & Engineering",
            url: "https://integratewise.ai/solutions/product-engineering",
          },
        ]}
      />
      <Header />
      <main id="main">
        <ProductEngineeringContent />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
