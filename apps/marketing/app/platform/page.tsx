import { Metadata } from "next";
import { PlatformHero } from "@/components/platform-hero";
import { PlatformFeatures } from "@/components/platform-features";
import { PlatformCTA } from "@/components/platform-cta";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: "Platform — Spine Workspace | IntegrateWise",
  description:
    "The platform that powers your self-organizing workspace. Connect tools, assemble context, and work from one place.",
  openGraph: {
    title: "Platform — Spine Workspace | IntegrateWise",
    description:
      "The platform that powers your self-organizing workspace. Connect tools, assemble context, and work from one place.",
  },
};

export default function PlatformPage() {
  return (
    <>
      <Navigation />
      <main>
        <PlatformHero />
        <PlatformFeatures />
        <PlatformCTA />
      </main>
      <Footer />
    </>
  );
}
