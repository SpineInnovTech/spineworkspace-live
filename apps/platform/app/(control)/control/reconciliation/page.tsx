import { ConsolePage } from "@/components/console/module-page";
import { OperatorReconciliationConsole } from "@/components/control/reconciliation-console";
import { requirePlatformOwner } from "@/lib/server/viewer";
export const dynamic = "force-dynamic";
export default async function ControlReconciliationPage() {
  await requirePlatformOwner();
  return <ConsolePage route="/control/reconciliation" description="Operational failure evidence with independently verified operator access."><OperatorReconciliationConsole /></ConsolePage>;
}
