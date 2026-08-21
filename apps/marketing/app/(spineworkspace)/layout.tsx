/**
 * Layout for Spine Workspace product site route group.
 * This layout wraps all product site pages with consistent branding and navigation.
 */

import type { Metadata } from "next";
import { getSiteConfig } from "../../config/sites";
import { generateMetadata as generateSeoMetadata } from "../../lib/metadata";
import { MarketingHeader } from "../../components/shell/marketing-header";
import { MarketingFooter } from "../../components/shell/marketing-footer";

export async function generateMetadata({ params }: { params: Promise<any> }): Promise<Metadata> {
  const hostname = "spineworkspace.com";
  const siteConfig = getSiteConfig(hostname);
  
  if (!siteConfig) {
    return {
      title: "Spine Workspace - One Workbench for All Your Work",
      description: "Stop switching tools. Start doing work.",
    };
  }

  return generateSeoMetadata(hostname, "/", {
    title: "Spine Workspace - One Workbench for All Your Work",
    description: "Your tools have the data. You still have to juggle them all day. Spine Workspace brings everything together.",
  });
}

export default function ProductLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#100f0d] text-[#f5efe6]">
      <MarketingHeader siteKind="product" />
      <main>{children}</main>
      <MarketingFooter siteKind="product" />
    </div>
  );
}
