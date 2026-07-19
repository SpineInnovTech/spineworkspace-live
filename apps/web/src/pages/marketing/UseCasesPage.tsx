import { MarketingShell } from "@/pages/marketing/MarketingShell";
import { UseCasesContent } from "@/content/use-cases";

export const meta = {
  title: "Use Cases - IntegrateWise",
  description: "132 persona × industry combinations. One Spine. Twelve perspectives. Eleven industries.",
  canonical: "https://integratewise.ai/use-cases",
};

export default function UseCasesPage() {
  return (
    <MarketingShell meta={meta}>
      <UseCasesContent />
    </MarketingShell>
  );
}
