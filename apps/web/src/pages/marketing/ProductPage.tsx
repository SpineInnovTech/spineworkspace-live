import { MarketingShell } from "@/pages/marketing/MarketingShell";
import { ProductContent } from "@/content/product";

export const meta = {
  title: "Product - IntegrateWise",
  description: "The Twin. The Workspace. One unified place where humans and AI work together.",
  canonical: "https://integratewise.ai/product",
};

export default function ProductPage() {
  return (
    <MarketingShell meta={meta}>
      <ProductContent />
    </MarketingShell>
  );
}
