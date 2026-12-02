import { FabricShell } from "@/components/fabric-shell";
import { StoreOverview } from "@/components/store-overview";
import { FABRIC_MODULES } from "@/lib/modules";

const HOME = FABRIC_MODULES[0]!;

/**
 * Fabric Home: the contextual data estate. Layout of record: UX Pilot PLT-SFS-001 (Store Overview).
 * The shared shell states the signed-out condition in its context bar; the page itself shows no data.
 */
export default function FabricHomePage() {
  return (
    <FabricShell module={HOME}>
      <StoreOverview />
    </FabricShell>
  );
}
