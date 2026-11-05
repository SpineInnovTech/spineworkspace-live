import { Panel } from "@spineworkspace/design-system";

import type { FabricLaneArtifact } from "@/lib/fabric-artifact";

export function FabricLenses({ artifact }: { artifact: FabricLaneArtifact }) {
  const lenses = Object.entries(artifact.lenses);

  return (
    <Panel
      title="Lenses"
      description="Host-facing entry points compiled from the fabric. Each lens maps a projection to a host template."
    >
      {lenses.length === 0 ? (
        <p className="rounded-md border border-dashed border-border px-3 py-4 text-xs text-muted-foreground">
          No lenses are compiled for this lane.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th scope="col" className="py-2 pr-4 font-medium">
                  Lens
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Projection
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Host template
                </th>
                <th scope="col" className="py-2 font-medium">
                  Descope flow
                </th>
              </tr>
            </thead>
            <tbody>
              {lenses.map(([key, lens]) => (
                <tr key={key} className="border-b border-border last:border-b-0">
                  <td className="py-2 pr-4">
                    <span className="font-medium text-foreground">{lens.label}</span>
                    <span className="ml-1.5 font-mono text-[11px] text-muted-foreground">{key}</span>
                  </td>
                  <td className="py-2 pr-4 font-mono text-muted-foreground">{lens.projectionId}</td>
                  <td className="py-2 pr-4 font-mono text-muted-foreground">{lens.hostTemplate}</td>
                  <td className="py-2 font-mono text-muted-foreground">
                    {lens.descopeFlowRef ?? "none"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
