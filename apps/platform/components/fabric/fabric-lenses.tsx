import {
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
  Panel,
} from "@spineworkspace/design-system/primitives";

import { consoleEmptyClass } from "@/components/console/console-fields";
import type { FabricLaneArtifact } from "@/lib/fabric-artifact";

export function FabricLenses({ artifact }: { artifact: FabricLaneArtifact }) {
  const lenses = Object.entries(artifact.lenses);

  return (
    <Panel
      title="Lenses"
      description="Host-facing entry points compiled from the fabric. Each lens maps a projection to a host template."
    >
      {lenses.length === 0 ? (
        <p className={consoleEmptyClass}>
          No lenses are compiled for this lane.
        </p>
      ) : (
        <CoreTable>
          <CoreTableHeader>
            <CoreTableRow>
              <CoreTableHead scope="col">Lens</CoreTableHead>
              <CoreTableHead scope="col">Projection</CoreTableHead>
              <CoreTableHead scope="col">Host template</CoreTableHead>
              <CoreTableHead scope="col">Descope flow</CoreTableHead>
            </CoreTableRow>
          </CoreTableHeader>
          <CoreTableBody>
            {lenses.map(([key, lens]) => (
              <CoreTableRow key={key}>
                <CoreTableCell>
                  <span className="font-medium text-foreground">{lens.label}</span>
                  <span className="ml-1.5 font-mono text-sm leading-6 text-muted-foreground">{key}</span>
                </CoreTableCell>
                <CoreTableCell className="font-mono text-muted-foreground">{lens.projectionId}</CoreTableCell>
                <CoreTableCell className="font-mono text-muted-foreground">{lens.hostTemplate}</CoreTableCell>
                <CoreTableCell className="font-mono text-muted-foreground">
                  {lens.descopeFlowRef ?? "none"}
                </CoreTableCell>
              </CoreTableRow>
            ))}
          </CoreTableBody>
        </CoreTable>
      )}
    </Panel>
  );
}
