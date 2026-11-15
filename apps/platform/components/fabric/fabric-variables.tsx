import { Badge, Panel } from "@spineworkspace/design-system/primitives";

import { consoleEmptyClass } from "@/components/console/console-fields";
import type { FabricLaneArtifact } from "@/lib/fabric-artifact";

export function FabricVariables({ artifact }: { artifact: FabricLaneArtifact }) {
  return (
    <Panel
      title="Generated deployment variables"
      description="Outputs of the compiler, not sources of truth. Values are never rendered here because they include lane secrets and provider endpoints."
      actions={
        <Badge variant="outline" className="text-[11px]">
          names only
        </Badge>
      }
    >
      {artifact.deploymentVarNames.length === 0 ? (
        <p className={consoleEmptyClass}>
          This lane generates no deployment variables.
        </p>
      ) : (
        <ul className="flex flex-wrap gap-1.5">
          {artifact.deploymentVarNames.map((name) => (
            <li
              key={name}
              className="rounded-md border border-border bg-background px-2 py-1 font-mono text-sm leading-6 text-muted-foreground"
            >
              {name}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
