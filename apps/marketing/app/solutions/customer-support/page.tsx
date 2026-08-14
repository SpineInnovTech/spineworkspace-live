import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { BreadcrumbJsonLd } from "@/components/structured-data";
import { CustomerSupportContent } from "./content";

export const metadata: Metadata = {
  title: "Customer Support | IntegrateWise",
  description:
    "Cases, account context, product evidence, known issues, and governed resolution workflows together.",
  alternates: { canonical: "/solutions/customer-support" },
  openGraph: {
    title: "Customer Support | IntegrateWise",
    description:
      "Cases, account context, product evidence, known issues, and governed resolution workflows together.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise" }],
  },
};

export default function CustomerSupportPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://integratewise.ai" },
          { name: "Solutions", url: "https://integratewise.ai/solutions" },
          {
            name: "Customer Support",
            url: "https://integratewise.ai/solutions/customer-support",
          },
        ]}
      />
      <Header />
      <main id="main">
        <CustomerSupportContent />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
