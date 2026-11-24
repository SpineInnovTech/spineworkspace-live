import { ConsolePage } from "@/components/console/module-page";
import { Banner, Panel } from "@spineworkspace/design-system/primitives";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default function HealthScoresPage() {
  return (
    <ConsolePage
      route="/customer-success/health"
      title="Health Scores & Adoption"
      description="Product adoption, usage analytics, health scoring"
    >
      <Banner variant="info" title="Health Scores — Contract Pending">
        This page requires the <code>health-scores</code> read contract. Currently showing mock structure.
        Connect to authenticated Gateway when contract is published.
      </Banner>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Link href="/customer-success/health/ACC-001">
          <Panel title="Health Score Detail (ACC-001)" description="Acme Corporation — Health: 87/100" className="h-full hover:border-primary transition-colors cursor-pointer">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Overall: 87/100 ↑ (last 30 days)</p>
              <p className="text-sm text-muted-foreground">Product adoption: 78%</p>
              <p className="text-sm text-muted-foreground">Feature usage: 12/15 core features</p>
              <p className="text-sm text-muted-foreground">Last activity: 2 hours ago</p>
            </div>
          </Panel>
        </Link>
        <Link href="/customer-success/health/ACC-002">
          <Panel title="Health Score Detail (ACC-002)" description="Globex Industries — Health: 62/100" className="h-full hover:border-primary transition-colors cursor-pointer">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Overall: 62/100 ⚠️ (last 30 days)</p>
              <p className="text-sm text-muted-foreground">Product adoption: 45%</p>
              <p className="text-sm text-muted-foreground">Feature usage: 5/15 core features</p>
              <p className="text-sm text-muted-foreground">Last activity: 5 days ago</p>
            </div>
          </Panel>
        </Link>
      </div>
    </ConsolePage>
  );
}