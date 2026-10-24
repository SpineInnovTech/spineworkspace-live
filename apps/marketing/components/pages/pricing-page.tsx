import { WORKSPACE_PRICING } from "@spineworkspace/workbench-config";
import { ProductDetail } from "@/components/product-detail";
const usd = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(cents / 100);
export function PricingPage() {
  return <ProductDetail path="/pricing" sectionTitle="Price the workspace around your team." features={[
    { title: `${usd(WORKSPACE_PRICING.seatMonthlyCents)} per seat / month`, body: "Start with the people who will work in the workspace.", icon: "people" },
    { title: `${usd(WORKSPACE_PRICING.toolMonthlyCents)} per connected tool`, body: "Add the supported source systems your workflow needs.", icon: "connection" },
    { title: `${usd(WORKSPACE_PRICING.syncStreamMonthlyCents)} per sync stream`, body: "Include high-frequency streams where your workflow requires them.", icon: "workflow" },
    { title: `${usd(WORKSPACE_PRICING.capacityMonthlyCents)} optional capacity`, body: "Add capacity to the shared workspace when needed.", icon: "context" },
  ]} note={{ title: "20% annual billing discount", body: "Each domain has the same interactive workspace calculator. Choose your domain to estimate seats, tools, streams and capacity.", href: "/#solutions", label: "Choose your domain" }} next={{ heading: "One workspace. Thirteen ways to begin.", label: "Explore domains", href: "/#solutions" }} />;
}
