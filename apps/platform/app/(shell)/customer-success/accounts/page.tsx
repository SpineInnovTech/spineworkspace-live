import Link from "next/link";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { getViewer } from "@/lib/server/viewer";
import { Banner, Panel, Badge } from "@spineworkspace/design-system/primitives";
import { listMockAccounts } from "@/lib/workbench/account-success-fixtures";
import { UnifiedLauncher } from "@/components/workbench-framework";

export const dynamic = "force-dynamic";

export default async function AccountSuccessPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  const accounts = listMockAccounts();

  return (
    <ConsolePage
      route="/customer-success/accounts"
      title="Account Success"
      description="Account 360, health scores, adoption, renewals, risks"
    >
      <div className="space-y-4">
        <Banner variant="info" title="Account Success Workbench — contract pending">
          Requires the <code>account-360</code> read contract. List and detail use mock-validated fixtures until
          the Gateway contract is published. Authenticated shell/session remains production path.
        </Banner>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {accounts.map((account) => (
            <Link key={account.id} href={`/customer-success/accounts/${account.id}`} className="block">
              <Panel
                title={`${account.name} (${account.id})`}
                description={`${account.tier} · ${account.arr}`}
                className="h-full cursor-pointer transition-colors hover:border-primary"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="info">Health {account.health.overall}/100</Badge>
                    <Badge variant="neutral">Adoption {account.health.adoption}%</Badge>
                    <Badge variant="outline">Renewal {account.renewal}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Entity360 · evidence rail · Twin proposals on shared Account ID
                  </p>
                </div>
              </Panel>
            </Link>
          ))}
        </div>

        <UnifiedLauncher profile={viewer.profile} surface="customer-platform" />
      </div>
    </ConsolePage>
  );
}
