import { ConsolePage } from "@/components/console/module-page";
import { Banner, Panel } from "@spineworkspace/design-system/primitives";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default function RenewalsPage() {
  return (
    <ConsolePage
      route="/customer-success/renewals"
      title="Renewals & Expansion"
      description="Renewal pipeline, expansion opportunities, churn risk"
    >
      <Banner variant="info" title="Renewals — Contract Pending">
        This page requires the <code>renewals</code> read contract. Currently showing mock structure.
        Connect to authenticated Gateway when contract is published.
      </Banner>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Link href="/customer-success/renewals/ACC-001">
          <Panel title="Renewal Detail (ACC-001)" description="Acme Corporation — Renewal: 2025-Q3" className="h-full hover:border-primary transition-colors cursor-pointer">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">ARR: $180K — Enterprise tier</p>
              <p className="text-sm text-muted-foreground">Renewal date: 2025-09-30</p>
              <p className="text-sm text-muted-foreground">Expansion potential: +$45K (additional seats)</p>
              <p className="text-sm text-muted-foreground">Churn risk: Low</p>
            </div>
          </Panel>
        </Link>
        <Link href="/customer-success/renewals/ACC-002">
          <Panel title="Renewal Detail (ACC-002)" description="Globex Industries — Renewal: 2025-Q1" className="h-full hover:border-primary transition-colors cursor-pointer">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">ARR: $42K — Growth tier</p>
              <p className="text-sm text-muted-foreground">Renewal date: 2025-03-15</p>
              <p className="text-sm text-muted-foreground">Expansion potential: +$12K (feature upgrade)</p>
              <p className="text-sm text-muted-foreground">Churn risk: Medium ⚠️</p>
            </div>
          </Panel>
        </Link>
      </div>
    </ConsolePage>
  );
}