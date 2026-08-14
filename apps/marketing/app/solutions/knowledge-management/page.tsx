import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { KnowledgeManagementContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Knowledge Management | SpineWorkspace",
  description:
    "Institutional knowledge that compounds. Capture, organize, and surface knowledge across every team.",
  alternates: { canonical: "/solutions/knowledge-management" },
  openGraph: {
    title: "Knowledge Management | SpineWorkspace",
    description:
      "Institutional knowledge that compounds. Capture, organize, and surface knowledge across every team.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "SpineWorkspace" }],
  },
};

export default function KnowledgeManagementPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://spineworkspace.ai" },
          { name: "Solutions", url: "https://spineworkspace.ai/solutions" },
          {
            name: "Knowledge Management",
            url: "https://spineworkspace.ai/solutions/knowledge-management",
          },
        ]}
      />
      <Header />
      <main id="main">
        <KnowledgeManagementContent />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
