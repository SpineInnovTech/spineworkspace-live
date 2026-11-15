import { FabricChecks } from "@/components/fabric/fabric-checks";
import { FabricFrame } from "@/components/fabric/fabric-frame";
import { FABRIC_BASE_PATH } from "@/lib/fabric-screens";
import { loadFabricFromSearchParams } from "@/lib/server/fabric";

export const metadata = { title: "Fabric checks — SpineWorkspace Platform" };

export default async function FabricChecksPage({
  searchParams,
}: {
  searchParams: Promise<{ lane?: string | string[] }>;
}) {
  const model = await loadFabricFromSearchParams(searchParams);

  return (
    <FabricFrame model={model} path={`${FABRIC_BASE_PATH}/checks`}>
      {(artifact) => <FabricChecks artifact={artifact} />}
    </FabricFrame>
  );
}
