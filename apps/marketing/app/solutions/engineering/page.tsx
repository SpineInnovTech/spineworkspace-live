import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { EngineeringContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Engineering Teams | SpineWorkspace",
  description:
    "Ship faster with full context. See dependencies, blockers, and deployment status across every system.",
  alternates: { canonical: "/solutions/engineering" },
  openGraph: {
    title: "Engineering Teams | SpineWorkspace",
    description:
      "Ship faster with full context. See dependencies, blockers, and deployment status across every system.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "SpineWorkspace" }],
  },
};

export default function EngineeringPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://spineworkspace.ai" },
          { name: "Solutions", url: "https://spineworkspace.ai/solutions" },
          { name: "Engineering", url: "https://spineworkspace.ai/solutions/engineering" },
        ]}
      />
      <Header />
      <main id="main">
        <EngineeringContent />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
