import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { RevOpsContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "RevOps & GTM Alignment | Spine Workspace by IntegrateWise",
  description:
    "One source of truth for the entire revenue engine. Quota attainment, pipeline health, forecast accuracy, and cross-functional alignment in real time.",
  alternates: { canonical: "/solutions/revops" },
  openGraph: {
    title: "RevOps & GTM Alignment | Spine Workspace",
    description:
      "Unified revenue context, forecast reconciliation, and cross-functional operating rhythm over the Adaptive Spine.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Spine Workspace RevOps" }],
  },
};

export default function RevOpsPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://integratewise.ai" },
          { name: "Solutions", url: "https://integratewise.ai/solutions" },
          { name: "RevOps", url: "https://integratewise.ai/solutions/revops" },
        ]}
      />
      <Header />
      <main id="main">
        <RevOpsContent />
      </main>
      <Footer />
    </div>
  );
}
