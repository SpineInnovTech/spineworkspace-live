import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/structured-data";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { SpineWorkspaceContent } from "./content";

export const metadata: Metadata = {
  title: "IntegrateWise Workbench — The Self-Organizing Workspace",
  description:
    "The Self-Organizing Workspace for Human and AI Collaborative Work over the Adaptive Spine, empowered by One Auth Connectivity, Capability Fabric, and Continuity Platform via Loop.",
  alternates: { canonical: "/spine-workspace" },
  openGraph: {
    title: "IntegrateWise Workbench — The Self-Organizing Workspace",
    description:
      "Human and AI collaborative work over the Adaptive Spine, empowered by One Auth Connectivity, Capability Fabric, and Continuity Platform via Loop.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise Workbench" }],
  },
};

export default function SpineWorkspacePage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://www.spineworkspace.com" },
          {
            name: "IntegrateWise Workbench",
            url: "https://www.spineworkspace.com/spine-workspace",
          },
        ]}
      />
      <Header />
      <main id="main">
        <SpineWorkspaceContent />
      </main>
      <Footer />
    </div>
  );
}
