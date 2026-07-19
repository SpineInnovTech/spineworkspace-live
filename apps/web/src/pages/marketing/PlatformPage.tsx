import { MarketingShell } from "@/pages/marketing/MarketingShell";
import { PlatformContent } from "@/content/platform-enhanced";

export const meta = {
  title: "Platform - IntegrateWise",
  description: "The Adaptive Spine: One shared, normalized, governed memory across every tool, every AI, every session.",
  canonical: "https://integratewise.ai/platform",
};

export default function PlatformPage() {
  return (
    <MarketingShell meta={meta}>
      <PlatformContent />
    </MarketingShell>
  );
}
