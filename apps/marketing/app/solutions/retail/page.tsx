import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { RetailContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Retail & Ecommerce Solutions | IntegrateWise",
  description:
    "Unify omnichannel inventory, orders, fulfillment, and customer support into one governed operational workbench for retail brands.",
  alternates: { canonical: "/solutions/retail" },
  openGraph: {
    title: "Retail & Ecommerce Solutions | IntegrateWise",
    description:
      "Unify omnichannel inventory, orders, fulfillment, and customer support into one governed operational workbench for retail brands.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise Retail Solutions" }],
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
      </main>
      <Footer />
    </div>
  );
}
