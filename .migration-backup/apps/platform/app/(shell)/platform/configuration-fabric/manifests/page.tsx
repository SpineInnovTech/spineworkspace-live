import { FabricFrame } from "@/components/fabric/fabric-frame";
import { FabricManifestInventory } from "@/components/fabric/fabric-manifest-inventory";
import { FABRIC_BASE_PATH } from "@/lib/fabric-screens";
import { loadFabricFromSearchParams } from "@/lib/server/fabric";

export const metadata = { title: "Fabric definitions — SpineWorkspace Platform" };

export default async function FabricManifestsPage({
  searchParams,
}: {
  searchParams: Promise<{ lane?: string | string[] }>;
}) {
  const model = await loadFabricFromSearchParams(searchParams);

  return (
    <FabricFrame model={model} path={`${FABRIC_BASE_PATH}/manifests`}>
      {(artifact) => <FabricManifestInventory manifests={artifact.manifests} />}
    </FabricFrame>
  );
}
