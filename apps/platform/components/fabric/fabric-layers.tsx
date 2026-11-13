import { Panel } from "@spineworkspace/design-system";

import type { FabricLaneArtifact } from "@/lib/fabric-artifact";

export function FabricLayers({ artifact }: { artifact: FabricLaneArtifact }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel
        title="Layer stack"
        description="Resolution order: base, then environment overlay, then deployment overlay. Later layers win."
      >
        {artifact.layers.length === 0 ? (
          <p className="rounded-md border border-dashed border-border px-3 py-4 text-sm leading-6 text-muted-foreground">
            No layers were recorded for this lane.
          </p>
        ) : (
          <ol className="flex flex-col gap-1.5">
            {artifact.layers.map((layer, index) => (
              <li
                key={`${layer}-${index}`}
                className="flex items-center gap-2.5 rounded-md border border-border bg-background px-3 py-2"
              >
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-[11px] text-muted-foreground">
                  {index + 1}
                </span>
                <span className="truncate font-mono text-sm leading-6 text-foreground">{layer}</span>
              </li>
            ))}
          </ol>
        )}
      </Panel>

      <Panel
        title="Effective sections"
        description="The sections present in the compiled effective configuration after every layer is applied."
      >
        {artifact.effectiveSections.length === 0 ? (
          <p className="rounded-md border border-dashed border-border px-3 py-4 text-sm leading-6 text-muted-foreground">
            This lane compiled no effective sections.
          </p>
        ) : (
          <ul className="flex flex-wrap gap-1.5">
            {artifact.effectiveSections.map((section) => (
              <li
                key={section}
                className="rounded-md border border-border bg-background px-2 py-1 font-mono text-sm leading-6 text-muted-foreground"
              >
                {section}
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
