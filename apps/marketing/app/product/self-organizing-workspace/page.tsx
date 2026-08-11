import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { BreadcrumbJsonLd } from "@/components/structured-data";
import { TheSelfOrganizingWorkspaceContent } from "./content";

export const metadata: Metadata = {
  title: "The Self-Organizing Workspace | For Human & AI Collaborative Work",
  description:
    "The Self-Organizing Workspace for Human and AI Collaborative Work over the Adaptive Spine, empowered by One Auth Connectivity, Capability Fabric, and Continuity Platform via Loop.",
  alternates: { canonical: "/product/self-organizing-workspace" },
  openGraph: {
    title: "The Self-Organizing Workspace | IntegrateWise",
    description:
      "For Human and AI Collaborative Work over the Adaptive Spine, empowered by One Auth Connectivity, Capability Fabric, and Continuity Platform via Loop.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise" }],
  },
};

export default function SelfOrganizingWorkspacePage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://www.spineworkspace.com" },
          { name: "Product", url: "https://www.spineworkspace.com/product" },
          {
            name: "The Self-Organizing Workspace",
            url: "https://www.spineworkspace.com/product/self-organizing-workspace",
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
