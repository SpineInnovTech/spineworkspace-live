"use client";

import { SubdomainLanding } from "@/components/subdomain-landing";
import { Palette, Image, Users, TrendingUp, BarChart3, Zap } from "lucide-react";

export default function BrandstorePage() {
  return (
    <SubdomainLanding
      subdomain="brandstore"
      headline="Brand consistency, everywhere."
      subheadline="See assets, guidelines, and usage across every channel."
      description="The Brandstore Workbench gives you asset management, brand compliance, and AI-powered content creation."
      features={[
        {
          icon: <Palette className="w-6 h-6" />,
          title: "Brand Guidelines",
          description: "Centralized brand guidelines with compliance tracking.",
        },
        {
          icon: <Image className="w-6 h-6" />,
          title: "Asset Management",
          description: "Organize, search, and distribute brand assets across teams.",
        },
        {
          icon: <Users className="w-6 h-6" />,
          title: "Collaboration",
          description: "Review, approve, and publish brand content across channels.",
        },
        {
          icon: <TrendingUp className="w-6 h-6" />,
          title: "Brand Performance",
          description: "Track brand awareness, sentiment, and engagement metrics.",
        },
        {
          icon: <BarChart3 className="w-6 h-6" />,
          title: "Content Analytics",
          description: "See which brand content drives engagement and conversions.",
        },
        {
          icon: <Zap className="w-6 h-6" />,
          title: "One Auth",
          description:
            "Connect design tools, DAM, and channels once. Everything discovers automatically.",
        },
      ]}
      color="#ec4899"
    />
  );
}
