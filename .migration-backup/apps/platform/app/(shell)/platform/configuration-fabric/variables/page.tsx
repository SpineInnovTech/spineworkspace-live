import { FabricFrame } from "@/components/fabric/fabric-frame";
import { FabricVariables } from "@/components/fabric/fabric-variables";
import { FABRIC_BASE_PATH } from "@/lib/fabric-screens";
import { loadFabricFromSearchParams } from "@/lib/server/fabric";

export const metadata = { title: "Fabric variables — SpineWorkspace Platform" };

export default async function FabricVariablesPage({
  searchParams,
}: {
  searchParams: Promise<{ lane?: string | string[] }>;
}) {
  const model = await loadFabricFromSearchParams(searchParams);

  return (
    <FabricFrame model={model} path={`${FABRIC_BASE_PATH}/variables`}>
      {(artifact) => <FabricVariables artifact={artifact} />}
    </FabricFrame>
  );
}
