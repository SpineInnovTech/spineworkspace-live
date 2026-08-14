import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { BrandstoreContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Brand Store | SpineWorkspace",
  description:
    "Brand consistency across every touchpoint. Monitor, manage, and enforce brand standards at scale.",
  alternates: { canonical: "/solutions/brandstore" },
  openGraph: {
    title: "Brand Store | SpineWorkspace",
    description:
      "Brand consistency across every touchpoint. Monitor, manage, and enforce brand standards at scale.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "SpineWorkspace" }],
  },
};

export default function BrandstorePage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://spineworkspace.ai" },
          { name: "Solutions", url: "https://spineworkspace.ai/solutions" },
          { name: "Brand Store", url: "https://spineworkspace.ai/solutions/brandstore" },
        ]}
      />
      <Header />
      <main id="main">
        <BrandstoreContent />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
