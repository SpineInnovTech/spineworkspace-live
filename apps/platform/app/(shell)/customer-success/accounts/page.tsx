import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { getViewer } from "@/lib/server/viewer";
import { Panel, Banner } from "@spineworkspace/design-system/primitives";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default function AccountSuccessPage() {
  return (
    <ConsolePage
      route="/customer-success/accounts"
      title="Account Success"
      description="Account 360, health scores, adoption, renewals, risks"
    >
      <Banner variant="info" title="Account Success Workbench — Contract Pending">
        This workbench requires the <code>account-360</code> read contract. Currently showing mock structure.
        Connect to authenticated Gateway when contract is published.
      </Banner>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Link href="/customer-success/accounts/ACC-001">
          <Panel title="Account 360 (ACC-001)" description="Acme Corporation — Enterprise" className="h-full hover:border-primary transition-colors cursor-pointer">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Entity360 projection with relationships</p>
              <p className="text-sm text-muted-foreground">Health score: 87/100 ↑</p>
              <p className="text-sm text-muted-foreground">Adoption: 78% (Enterprise tier)</p>
              <p className="text-sm text-muted-foreground">Renewal: 2025-Q3 — $180K ARR</p>
            </div>
          </Panel>
        </Link>
        <Link href="/customer-success/accounts/ACC-002">
          <Panel title="Account 360 (ACC-002)" description="Globex Industries — Mid-Market" className="h-full hover:border-primary transition-colors cursor-pointer">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Entity360 projection with relationships</p>
              <p className="text-sm text-muted-foreground">Health score: 62/100 ⚠️</p>
              <p className="text-sm text-muted-foreground">Adoption: 45% (Growth tier)</p>
              <p className="text-sm text-muted-foreground">Renewal: 2025-Q1 — $42K ARR</p>
            </div>
          </Panel>
        </Link>
      </div>
    </ConsolePage>
  );
}