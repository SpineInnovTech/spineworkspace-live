import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { BreadcrumbJsonLd } from "@/components/structured-data";
import { TheSelfOrganizingWorkspaceContent } from "./content";

export const metadata: Metadata = {
  title: "The Self-Organizing Workspace | IntegrateWise",
  description:
    "Tables, views, and docs—unified by your Twin. A workspace that keeps truth, context, and action connected.",
  alternates: { canonical: "/product/self-organizing-workspace" },
  openGraph: {
    title: "The Self-Organizing Workspace | IntegrateWise",
    description:
      "Tables, views, and docs—unified by your Twin. A workspace that keeps truth, context, and action connected.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise" }],
  },
};

export default function SelfOrganizingWorkspacePage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://integratewise.ai" },
          { name: "Product", url: "https://integratewise.ai/product" },
          {
            name: "The Self-Organizing Workspace",
            url: "https://integratewise.ai/product/self-organizing-workspace",
          },
        ]}
      />

      <div className="min-h-screen bg-dark-section">
        <Header />
        <main id="main">
          <TheSelfOrganizingWorkspaceContent />
          <FinalCTA />
        </main>
        <Footer />
      </div>
    </>
  );
}
