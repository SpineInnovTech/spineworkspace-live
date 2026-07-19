import { MarketingShell } from "@/pages/marketing/MarketingShell";
import { SolutionsContent } from "@/content/solutions-main";

export const meta = {
  title: "Solutions - IntegrateWise",
  description: "Purpose-built surfaces for every role. One engine. Eleven personas.",
  canonical: "https://integratewise.ai/solutions",
};

export default function SolutionsPage() {
  return (
    <MarketingShell meta={meta}>
      <SolutionsContent />
    </MarketingShell>
  );
}
