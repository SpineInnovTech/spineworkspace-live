import Link from "next/link";
import { Panel } from "@spineworkspace/design-system";
import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";
import { requirePlatformOwner } from "@/lib/server/viewer";

export default async function ControlTenantsPage() {
  await requirePlatformOwner();

  return (
    <ConsolePage route="/control/tenants" description="Platform tenant provisioning and diagnostics.">
      <ModuleUnbound route="/control/tenants" extra={
        <Panel title="Tenant reconciliation">
          <Link href="/control/reconciliation" className="text-sm font-medium text-primary underline underline-offset-4">
            View reconciliation failures by tenant
          </Link>
        </Panel>
      } />
    </ConsolePage>
  );
}
