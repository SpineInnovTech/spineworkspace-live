import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { TechnicalAccountSuccessContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Technical Account Success | Spine Workspace by IntegrateWise",
  description:
    "Every system. Every incident. One governed view. Cross-system incident timelines, system health, blocker queues, and governed escalation paths.",
  alternates: { canonical: "/solutions/technical-account-success" },
  openGraph: {
    title: "Technical Account Success | Spine Workspace",
    description:
      "Cross-system incident timelines, system health, and governed escalation paths over the Adaptive Spine.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Spine Workspace" }],
  },
};

export default function TechnicalAccountSuccessPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://integratewise.ai" },
          { name: "Solutions", url: "https://integratewise.ai/solutions" },
          {
            name: "Technical Account Success",
            url: "https://integratewise.ai/solutions/technical-account-success",
          },
        ]}
      />
      <Header />
      <main id="main">
        <TechnicalAccountSuccessContent />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
