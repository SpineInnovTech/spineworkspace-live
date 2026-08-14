import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { TechnicalAccountSuccessContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Technical Account Success | SpineWorkspace",
  description:
    "Proactive technical health monitoring. See integration status, API usage, and technical risks before they become churn.",
  alternates: { canonical: "/solutions/technical-account-success" },
  openGraph: {
    title: "Technical Account Success | SpineWorkspace",
    description:
      "Proactive technical health monitoring. See integration status, API usage, and technical risks before they become churn.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "SpineWorkspace" }],
  },
};

export default function TechnicalAccountSuccessPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://spineworkspace.ai" },
          { name: "Solutions", url: "https://spineworkspace.ai/solutions" },
          {
            name: "Technical Account Success",
            url: "https://spineworkspace.ai/solutions/technical-account-success",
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
