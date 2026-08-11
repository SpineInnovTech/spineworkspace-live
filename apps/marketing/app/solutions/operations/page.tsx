import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { OperationsContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Business Operations — Delivery, Utilization, SLAs | IntegrateWise",
  description:
    "Delivery, utilization, SLAs, and exceptions — the operational picture that business leaders need to run the business.",
  alternates: { canonical: "/solutions/operations" },
  openGraph: {
    title: "Business Operations — Delivery, Utilization, SLAs | IntegrateWise",
    description:
      "Delivery, utilization, SLAs, and exceptions — the operational picture that business leaders need to run the business.",
    images: [
      { url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise Business Operations" },
    ],
  },
};

export default function OperationsPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://www.spineworkspace.com" },
          { name: "Solutions", url: "https://www.spineworkspace.com/solutions" },
          { name: "Operations", url: "https://www.spineworkspace.com/solutions/operations" },
        ]}
      />
      <Header />
      <main id="main">
        <OperationsContent />
      </main>
      <Footer />
    </div>
  );
}
