import { FabricFrame } from "@/components/fabric/fabric-frame";
import { FabricProvenance } from "@/components/fabric/fabric-provenance";
import { FABRIC_BASE_PATH } from "@/lib/fabric-screens";
import { loadFabricFromSearchParams } from "@/lib/server/fabric";

export const metadata = { title: "Fabric provenance — SpineWorkspace Platform" };

export default async function FabricProvenancePage({
  searchParams,
}: {
  searchParams: Promise<{ lane?: string | string[] }>;
}) {
  const model = await loadFabricFromSearchParams(searchParams);

  return (
    <FabricFrame model={model} path={`${FABRIC_BASE_PATH}/provenance`}>
      {(artifact) => <FabricProvenance artifact={artifact} />}
    </FabricFrame>
  );
}
