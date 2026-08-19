import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/structured-data";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { SpineWorkspaceContent } from "./content";

export const metadata: Metadata = {
  title: "Spine Workspace — The Self-Organizing Workspace by IntegrateWise",
  description:
    "The Self-Organizing Workspace that assembles the exact context, data, and governed actions you need based on your role, your domain, and what is happening right now.",
  alternates: { canonical: "/spine-workspace" },
  openGraph: {
    title: "Spine Workspace — The Self-Organizing Workspace",
    description:
      "One spine. Every operation. Governed. Human and AI collaborative work over the Adaptive Spine.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Spine Workspace" }],
  },
};

export default function SpineWorkspacePage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://integratewise.ai" },
          {
            name: "Spine Workspace",
            url: "https://spineworkspace.com",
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
