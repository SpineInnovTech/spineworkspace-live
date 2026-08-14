import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ServicesContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Services & Agencies Solutions | IntegrateWise",
  description:
    "Deliver client engagements on time and on budget with unified project delivery, utilization tracking, and milestone billing.",
  alternates: { canonical: "/solutions/services" },
  openGraph: {
    title: "Services & Agencies Solutions | IntegrateWise",
    description:
      "Deliver client engagements on time and on budget with unified project delivery, utilization tracking, and milestone billing.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise Services Solutions" }],
  },
};

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://www.spineworkspace.com" },
          { name: "Solutions", url: "https://www.spineworkspace.com/solutions" },
          { name: "Services", url: "https://www.spineworkspace.com/solutions/services" },
        ]}
      />
      <Header />
      <main id="main">
        <ServicesContent />
      </main>
      <Footer />
    </div>
  );
}
