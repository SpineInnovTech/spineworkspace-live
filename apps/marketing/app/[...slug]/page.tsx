import type { Metadata } from "next";
import { MarketingRoute } from "@/components/marketing-route";

export const metadata: Metadata = {
  title: "SpineWorkspace — The Operational Continuity Platform",
  description:
    "SpineWorkspace connects governed context, capability, execution, and evidence across your operational lifecycle.",
};

export default async function RoutePage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  return <MarketingRoute slug={slug} />;
}
