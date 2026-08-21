import { Metadata } from "next";
import { SolutionsHero } from "@/components/solutions-hero";
import { SolutionsGrid } from "@/components/solutions-grid";
import { SolutionsCTA } from "@/components/solutions-cta";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: "Solutions — Spine Workspace | IntegrateWise",
  description:
    "One workbench for every role. See how Spine Workspace transforms work for Sales, Customer Success, Finance, Engineering, and more.",
  openGraph: {
    title: "Solutions — Spine Workspace | IntegrateWise",
    description:
      "One workbench for every role. See how Spine Workspace transforms work for Sales, Customer Success, Finance, Engineering, and more.",
  },
};

export default function SolutionsPage() {
  return (
    <>
      <Navigation />
      <main>
        <SolutionsHero />
        <SolutionsGrid />
        <SolutionsCTA />
      </main>
      <Footer />
    </>
  );
}
