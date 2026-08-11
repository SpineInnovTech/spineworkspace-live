import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { RevOpsContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "RevOps — Pipeline, Forecast, Quota Clarity | IntegrateWise",
  description:
    "Revenue pipeline, forecast accuracy, quota attainment, and sales-to-CS handoff — the revenue operations picture that RevOps leaders need.",
  alternates: { canonical: "/solutions/revops" },
  openGraph: {
    title: "RevOps — Pipeline, Forecast, Quota Clarity | IntegrateWise",
    description:
      "Revenue pipeline, forecast accuracy, quota attainment, and sales-to-CS handoff — the revenue operations picture that RevOps leaders need.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise RevOps" }],
  },
};

export default function RevOpsPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://www.spineworkspace.com" },
          { name: "Solutions", url: "https://www.spineworkspace.com/solutions" },
          { name: "RevOps", url: "https://www.spineworkspace.com/solutions/revops" },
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
