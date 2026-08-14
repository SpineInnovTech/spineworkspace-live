import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { SalesContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Sales Teams | SpineWorkspace",
  description:
    "Close faster with full context. See every deal signal, every risk, every next step — without chasing updates.",
  alternates: { canonical: "/solutions/sales" },
  openGraph: {
    title: "Sales Teams | SpineWorkspace",
    description:
      "Close faster with full context. See every deal signal, every risk, every next step — without chasing updates.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "SpineWorkspace" }],
  },
};

export default function SalesPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://spineworkspace.ai" },
          { name: "Solutions", url: "https://spineworkspace.ai/solutions" },
          { name: "Sales", url: "https://spineworkspace.ai/solutions/sales" },
        ]}
      />
      <Header />
      <main id="main">
        <SalesContent />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
