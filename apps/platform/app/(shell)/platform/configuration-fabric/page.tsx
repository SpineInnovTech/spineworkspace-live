import { PageHeader } from "@spineworkspace/design-system";
import { FabricSurface } from "@/components/fabric/fabric-surface";
import { loadFabricReadModel } from "@/lib/server/fabric";

export const metadata = {
  title: "Configuration Fabric — SpineWorkspace Platform",
  description: "Compiled effective configuration, provenance, and equivalence proofs for this deployment lane.",
};

export default async function ConfigurationFabricPage({
  searchParams,
}: {
  searchParams: Promise<{ lane?: string | string[] }>;
}) {
  const params = await searchParams;
  const raw = params?.lane;
  const lane = Array.isArray(raw) ? raw[0] : raw;
  const model = loadFabricReadModel(lane);

  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader
        breadcrumb="Platform"
        title="Configuration Fabric"
        description="Compiled effective configuration, layer provenance, manifest inventory, and equivalence proofs that gate authority."
      />
      <div className="px-4 lg:px-6">
        <FabricSurface model={model} />
      </div>
    </div>
  );
}
