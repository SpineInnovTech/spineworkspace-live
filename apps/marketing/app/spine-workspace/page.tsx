import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/structured-data";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { SpineWorkspaceContent } from "./content";

export const metadata: Metadata = {
  title: "IntegrateWise Workbench | Connected context, governed action",
  description:
    "One role-specific workbench over the IntegrateWise Spine, with host-aware discovery, a Silent Twin, and approval before execution.",
  alternates: { canonical: "/spine-workspace" },
  openGraph: {
    title: "IntegrateWise Workbench | Connected context, governed action",
    description:
      "Connect each host once. Discover permitted context. Work from one governed surface.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise Workbench" }],
  },
};

export default function SpineWorkspacePage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://integratewise.ai" },
          { name: "IntegrateWise Workbench", url: "https://integratewise.ai/spine-workspace" },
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
