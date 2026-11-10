import { FabricFrame } from "@/components/fabric/fabric-frame";
import { FabricOverview } from "@/components/fabric/fabric-overview";
import { FABRIC_BASE_PATH } from "@/lib/fabric-screens";
import { loadFabricFromSearchParams } from "@/lib/server/fabric";

export const metadata = {
  title: "Configuration Fabric — SpineWorkspace Platform",
  description: "Compiled effective configuration, provenance, and equivalence proofs for this deployment lane.",
};

export default async function ConfigurationFabricPage({
  searchParams,
}: {
  searchParams: Promise<{ lane?: string | string[] }>;
}) {
  const model = await loadFabricFromSearchParams(searchParams);

  return (
    <FabricFrame model={model} path={FABRIC_BASE_PATH}>
      {(artifact, lane) => <FabricOverview artifact={artifact} lane={lane} />}
    </FabricFrame>
  );
}
