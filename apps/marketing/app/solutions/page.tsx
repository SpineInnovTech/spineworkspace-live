import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { SolutionsContent } from "./content";
import { StatsBar } from "@/components/stats-bar";
import { BenefitsGrid } from "@/components/benefits-grid";
import { TestimonialsSection } from "@/components/testimonials-section";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Solutions — Self-Organizing Workspace for Human & AI Work | IntegrateWise",
  description:
    "One Spine. Dynamic Self-Organizing Workspaces for Human & AI collaborative work across every function, industry, and role.",
  alternates: { canonical: "/solutions" },
  openGraph: {
    title: "Solutions — Self-Organizing Workspace for Human & AI Work | IntegrateWise",
    description:
      "One Spine. Dynamic Self-Organizing Workspaces for Human & AI collaborative work across every function, industry, and role.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise" }],
  },
};

export default function SolutionsPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://www.spineworkspace.com" },
          { name: "Solutions", url: "https://www.spineworkspace.com/solutions" },
        ]}
      />
      <Header />
      <main id="main">
        <SolutionsContent />
        <StatsBar
          stats={[
            { value: 16, suffix: "", label: "Domain solutions" },
            { value: 5, suffix: "", label: "Industries served" },
            { value: 1, suffix: "", label: "Unified Spine" },
            { value: 100, suffix: "%", label: "Governed actions" },
          ]}
        />
        <BenefitsGrid tag="Why IntegrateWise" heading="Same Spine. Every context." />
        <TestimonialsSection heading="Teams already using IntegrateWise." />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
