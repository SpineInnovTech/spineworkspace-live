import Link from "next/link";
import { Button } from "@spineworkspace/design-system/primitives";
import { FabricStore } from "@/components/context/fabric-store";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { getViewer } from "@/lib/server/viewer";

export const metadata = { title: "Spine Fabric Store | SpineWorkspace Platform" };

export default async function FabricPage() {
  if (!(await getViewer())) return <SessionRecovery />;
  return (
    <div data-uxpilot-frame="PLT-SFS-001" className="min-w-0 space-y-4 p-4 sm:p-6 lg:p-7">
      <nav aria-label="Fabric views" className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <Link href="/context/graph">Records, relationships &amp; lineage</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/context/bundles">Bundles &amp; projections</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/context/files">Files &amp; documents</Link>
        </Button>
      </nav>
      <FabricStore />
    </div>
  );
}
