import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ProfessionalServicesContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Professional Services Solutions | IntegrateWise",
  description:
    "Drive client engagement delivery, consultant utilization, and realization rates with unified practice context in IntegrateWise.",
  alternates: { canonical: "/solutions/professional-services" },
  openGraph: {
    title: "Professional Services Solutions | IntegrateWise",
    description:
      "Drive client engagement delivery, consultant utilization, and realization rates with unified practice context in IntegrateWise.",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "IntegrateWise Professional Services Solutions",
      },
    ],
  },
};

export default function ProfessionalServicesPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://www.spineworkspace.com" },
          { name: "Solutions", url: "https://www.spineworkspace.com/solutions" },
          {
            name: "Professional Services",
            url: "https://www.spineworkspace.com/solutions/professional-services",
          },
        ]}
      />
      <Header />
      <main id="main">
        <ProfessionalServicesContent />
      </main>
      <Footer />
    </div>
  );
}
