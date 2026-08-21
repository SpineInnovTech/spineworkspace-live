/**
 * Layout for IntegrateWise firm site route group.
 * This layout wraps all firm site pages with consistent branding and navigation.
 */

import type { Metadata } from "next";
import { getSiteConfig } from "../../config/sites";
import { generateMetadata as generateSeoMetadata } from "../../lib/metadata";
import { MarketingHeader } from "../../components/shell/marketing-header";
import { MarketingFooter } from "../../components/shell/marketing-footer";

export async function generateMetadata({ params }: { params: Promise<any> }): Promise<Metadata> {
  const hostname = "integratewise.ai";
  const siteConfig = getSiteConfig(hostname);
  
  if (!siteConfig) {
    return {
      title: "IntegrateWise - The Self-Organizing Workspace",
      description: "Stop switching tools. Start doing work.",
    };
  }

  return generateSeoMetadata(hostname, "/", {
    title: "IntegrateWise - The Self-Organizing Workspace",
    description: "Stop switching tools. Start doing work. One workbench for all your work.",
  });
}

export default function FirmLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#100f0d] text-[#f5efe6]">
      <MarketingHeader siteKind="firm" />
      <main>{children}</main>
      <MarketingFooter siteKind="firm" />
    </div>
  );
}
