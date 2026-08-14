import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ManufacturingContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Manufacturing & Trade Solutions | IntegrateWise",
  description:
    "Connect supply chain telemetry, ERP purchase orders, and customer commitments into one governed operational workbench.",
  alternates: { canonical: "/solutions/manufacturing" },
  openGraph: {
    title: "Manufacturing & Trade Solutions | IntegrateWise",
    description:
      "Connect supply chain telemetry, ERP purchase orders, and customer commitments into one governed operational workbench.",
    images: [
      { url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise Manufacturing Solutions" },
    ],
  },
};

export default function ManufacturingPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://www.spineworkspace.com" },
          { name: "Solutions", url: "https://www.spineworkspace.com/solutions" },
          { name: "Manufacturing", url: "https://www.spineworkspace.com/solutions/manufacturing" },
        ]}
      />
      <Header />
      <main id="main">
        <ManufacturingContent />
      </main>
      <Footer />
    </div>
  );
}
