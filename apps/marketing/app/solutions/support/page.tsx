import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { SupportContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Support Teams | SpineWorkspace",
  description:
    "Resolve faster with full context. See customer history, product usage, and issue patterns across every channel.",
  alternates: { canonical: "/solutions/support" },
  openGraph: {
    title: "Support Teams | SpineWorkspace",
    description:
      "Resolve faster with full context. See customer history, product usage, and issue patterns across every channel.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "SpineWorkspace" }],
  },
};

export default function SupportPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://spineworkspace.ai" },
          { name: "Solutions", url: "https://spineworkspace.ai/solutions" },
          { name: "Support", url: "https://spineworkspace.ai/solutions/support" },
        ]}
      />
      <Header />
      <main id="main">
        <SupportContent />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
