import { SpineFabricOverview } from "@/components/spine-fabric/spine-fabric-overview";
import { readSpineFabric } from "@/lib/spine-fabric/estate";

export const metadata = {
  title: "Spine Fabric store — SpineWorkspace Platform",
};

/**
 * Spine Fabric store overview (`PLT-SFS-001`).
 *
 * Session-free by the verification decision: the gate belongs to the auth phase. It reads only committed inventory, so
 * it cannot report a store fact it has not observed; the five contracts that would fill the store are named on the page.
 */
export default function SpineFabricPage() {
  return <SpineFabricOverview read={readSpineFabric()} />;
}
