import { MarketingShell } from "@/pages/marketing/MarketingShell";
import { AIContent } from "@/content/ai";

export const meta = {
  title: "AI - IntegrateWise",
  description: "AI Connectors: Claude, OpenAI, Perplexity, Kimi. Plug into your Spine. Get grounded context.",
  canonical: "https://integratewise.ai/ai",
};

export default function AIPage() {
  return (
    <MarketingShell meta={meta}>
      <AIContent />
    </MarketingShell>
  );
}
