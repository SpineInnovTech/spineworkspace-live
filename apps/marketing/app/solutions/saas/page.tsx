import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { SaasContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "SaaS & Subscription Solutions | IntegrateWise",
  description:
    "Unify product telemetry, recurring billing, and account lifecycle management into one governed operational workbench for SaaS teams.",
  alternates: { canonical: "/solutions/saas" },
  openGraph: {
    title: "SaaS & Subscription Solutions | IntegrateWise",
    description:
      "Unify product telemetry, recurring billing, and account lifecycle management into one governed operational workbench for SaaS teams.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise SaaS Solutions" }],
  },
};

export default function SaasPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://www.spineworkspace.com" },
          { name: "Solutions", url: "https://www.spineworkspace.com/solutions" },
          { name: "SaaS", url: "https://www.spineworkspace.com/solutions/saas" },
        ]}
      />
      <Header />
      <main id="main">
        <SaasContent />
      </main>
      <Footer />
    </div>
  );
}
