import { useEffect } from "react";
import { applyMarketingMeta, trackPageView } from "@/lib/marketing-seo";
import { loadMarketingAnalytics } from "@/lib/marketing-analytics";
import { landingContent } from "@/content/landing";

export type MarketingMeta = {
  title?: string;
  description?: string;
  canonical?: string;
  keywords?: readonly string[];
  ogImage?: string;
};

export function MarketingShell({
  children,
  meta,
}: {
  children: React.ReactNode;
  meta?: MarketingMeta;
}) {
  useEffect(() => {
    applyMarketingMeta({
      title:
        meta?.title ||
        landingContent.headline.replace(/[^a-zA-Z0-9 ]+/g, "").trim() ||
        "IntegrateWise",
      description: meta?.description || landingContent.subheadline,
      canonical: meta?.canonical || "https://integratewise.ai/",
      keywords: meta?.keywords || [
        "operational continuity",
        "AI platform",
        "enterprise AI",
        "capability fabric",
        "governed AI",
        "Adaptive Spine",
        "workbench",
      ],
      ogImage: meta?.ogImage || "/og-image.png",
    });

    loadMarketingAnalytics();
    trackPageView(meta?.canonical || "/");
  }, [meta]);

  return <>{children}</>;
}

export default MarketingShell;
