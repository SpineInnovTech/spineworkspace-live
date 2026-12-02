import { headers } from "next/headers";

import { FabricShell } from "@/components/fabric-shell";
import { StoreOverview } from "@/components/store-overview";
import { loadFabricOverview } from "@/lib/fabric-overview";
import { FABRIC_MODULES } from "@/lib/modules";

const HOME = FABRIC_MODULES[0]!;

/**
 * Fabric Home: the contextual data estate (UX Pilot PLT-SFS-001, Store Overview).
 *
 * The page reads its figures through one loader. Without a verified session the loader answers
 * `signed_out` and every panel states "Not connected"; the shell's context bar says who is missing.
 */
export default async function FabricHomePage() {
  const result = await loadFabricOverview({ headers: await headers() });
  return (
    <FabricShell module={HOME}>
      <StoreOverview result={result} />
    </FabricShell>
  );
}
