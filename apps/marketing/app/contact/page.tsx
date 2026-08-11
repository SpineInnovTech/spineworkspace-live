import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ContactContent } from "./content";
import { ContactOnboardingGather } from "./sticky-sections";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Contact | IntegrateWise",
  description: "Activate IntegrateWise — connect your tools and activate your workspace.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact | IntegrateWise",
    description: "Activate IntegrateWise — connect your tools and activate your workspace.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise" }],
  },
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://www.spineworkspace.com" },
          { name: "Contact", url: "https://www.spineworkspace.com/contact" },
        ]}
      />
      <Header />
      <main id="main">
        <ContactContent defaultIntent="contact" />
        <ContactOnboardingGather />
      </main>
      <Footer />
    </div>
  );
}
