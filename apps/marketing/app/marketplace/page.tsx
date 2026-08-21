import { Metadata } from "next";
import { MarketplaceHero } from "@/components/marketplace-hero";
import { MarketplaceOptions } from "@/components/marketplace-options";
import { MarketplaceCTA } from "@/components/marketplace-cta";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

export const metadata: Metadata = {
  title: "Marketplace — Spine Workspace | IntegrateWise",
  description:
    "Explore our Plugin Marketplace and MCP Marketplace. Install connectors and tools at your own pace.",
  openGraph: {
    title: "Marketplace — Spine Workspace | IntegrateWise",
    description:
      "Explore our Plugin Marketplace and MCP Marketplace. Install connectors and tools at your own pace.",
  },
};

export default function MarketplacePage() {
  return (
    <>
      <Navigation />
      <main>
        <MarketplaceHero />
        <MarketplaceOptions />
        <MarketplaceCTA />
      </main>
      <Footer />
    </>
  );
}
