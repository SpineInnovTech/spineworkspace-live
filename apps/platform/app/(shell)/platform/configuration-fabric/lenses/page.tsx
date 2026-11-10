import { FabricFrame } from "@/components/fabric/fabric-frame";
import { FabricLenses } from "@/components/fabric/fabric-lenses";
import { FABRIC_BASE_PATH } from "@/lib/fabric-screens";
import { loadFabricFromSearchParams } from "@/lib/server/fabric";

export const metadata = { title: "Fabric lenses — SpineWorkspace Platform" };

export default async function FabricLensesPage({
  searchParams,
}: {
  searchParams: Promise<{ lane?: string | string[] }>;
}) {
  const model = await loadFabricFromSearchParams(searchParams);

  return (
    <FabricFrame model={model} path={`${FABRIC_BASE_PATH}/lenses`}>
      {(artifact) => <FabricLenses artifact={artifact} />}
    </FabricFrame>
  );
}
