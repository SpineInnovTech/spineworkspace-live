import { FabricSurface } from "@/components/fabric/fabric-surface";
import { loadFabricReadModel } from "@/lib/server/fabric";

export const metadata = {
  title: "Configuration Fabric — SpineWorkspace Platform",
  description:
    "Compiled effective configuration, provenance, and equivalence proofs for this deployment lane.",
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
    <div className="space-y-6 p-6">
      <header className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Platform</p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
          Configuration Fabric
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          The compiled effective configuration this deployment boots from: provenance, layer stack,
          manifest inventory, and the equivalence proofs that gate authority.
        </p>
      </header>

      <FabricSurface model={model} />
    </div>
  );
}
