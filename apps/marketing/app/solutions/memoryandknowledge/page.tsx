import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { BreadcrumbJsonLd } from "@/components/structured-data";
import { MemoryAndKnowledgeContent } from "./content";

export const metadata: Metadata = {
  title: "Memory & Knowledge | IntegrateWise",
  description:
    "Evidence, organizational knowledge, and bounded continuity with provenance and governed promotion.",
  alternates: { canonical: "/solutions/memoryandknowledge" },
  openGraph: {
    title: "Memory & Knowledge | IntegrateWise",
    description:
      "Evidence, organizational knowledge, and bounded continuity with provenance and governed promotion.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise" }],
  },
};

export default function MemoryAndKnowledgePage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://integratewise.ai" },
          { name: "Solutions", url: "https://integratewise.ai/solutions" },
          {
            name: "Memory & Knowledge",
            url: "https://integratewise.ai/solutions/memoryandknowledge",
          },
        ]}
      />
      <Header />
      <main id="main">
        <MemoryAndKnowledgeContent />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
