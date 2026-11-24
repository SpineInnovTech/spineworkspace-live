import { notFound } from "next/navigation";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { getViewer } from "@/lib/server/viewer";
import { getMockAccount } from "@/lib/workbench/account-success-fixtures";
import { AccountSuccessWorkbench } from "@/components/workbench-framework/AccountSuccessWorkbench";

export const dynamic = "force-dynamic";

export default async function AccountSuccessDetailPage({
  params,
}: {
  params: Promise<{ accountId: string }> | { accountId: string };
}) {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  const resolved = await Promise.resolve(params);
  const account = getMockAccount(resolved.accountId);
  if (!account) notFound();

  return (
    <ConsolePage
      route={`/customer-success/accounts/${account.id}`}
      title={`Account Success · ${account.name}`}
      description="Account 360, health, evidence rail, Twin proposals (shared Account ID)"
    >
      <AccountSuccessWorkbench account={account} />
    </ConsolePage>
  );
}
