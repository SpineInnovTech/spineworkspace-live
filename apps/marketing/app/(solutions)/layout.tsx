/**
 * Layout for Solutions route group.
 * This layout wraps all solution-specific pages with consistent branding.
 */

import type { Metadata } from "next";
import { getSiteConfig } from "../../config/sites";
import { generateMetadata as generateSeoMetadata } from "../../lib/metadata";
import { MarketingHeader } from "../../components/shell/marketing-header";
import { MarketingFooter } from "../../components/shell/marketing-footer";
import { resolveSiteConfig, resolveSolutionId } from "../../lib/hostname";

export async function generateMetadata({ params }: { params: Promise<any> }): Promise<Metadata> {
  const hostname = "spineworkspace.com"; // Default for solutions
  const siteConfig = getSiteConfig(hostname);
  
  if (!siteConfig) {
    return {
      title: "Solutions - Spine Workspace",
      description: "Pre-configured workbenches for every role, function, and industry.",
    };
  }

  return generateSeoMetadata(hostname, "/solutions", {
    title: "Solutions - Spine Workspace",
    description: "Pre-configured workbenches tailored for specific roles, functions, and industries.",
  });
}

export default function SolutionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#100f0d] text-[#f5efe6]">
      <MarketingHeader siteKind="solution" />
      <main>{children}</main>
      <MarketingFooter siteKind="solution" />
    </div>
  );
}
