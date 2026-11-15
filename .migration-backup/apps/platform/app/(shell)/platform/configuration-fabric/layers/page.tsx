import { FabricFrame } from "@/components/fabric/fabric-frame";
import { FabricLayers } from "@/components/fabric/fabric-layers";
import { FABRIC_BASE_PATH } from "@/lib/fabric-screens";
import { loadFabricFromSearchParams } from "@/lib/server/fabric";

export const metadata = { title: "Fabric layers — SpineWorkspace Platform" };

export default async function FabricLayersPage({
  searchParams,
}: {
  searchParams: Promise<{ lane?: string | string[] }>;
}) {
  const model = await loadFabricFromSearchParams(searchParams);

  return (
    <FabricFrame model={model} path={`${FABRIC_BASE_PATH}/layers`}>
      {(artifact) => <FabricLayers artifact={artifact} />}
    </FabricFrame>
  );
}
