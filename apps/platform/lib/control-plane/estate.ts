import {
  readControlPlane as buildControlPlane,
  type ControlPlaneRead,
} from "@spineworkspace/platform-console";

import {
  PROVISIONED_CAPABILITIES,
  PROVISIONED_HOSTS,
  PROVISIONED_MCP_SERVERS,
} from "@/lib/catalog/provisioned-catalog.generated";
import { SERVICE_INVENTORY, summariseServices } from "@/lib/services/service-inventory";

/**
 * App-side adapter for the headless control-plane read model.
 *
 * The model itself lives in `@spineworkspace/platform-console` so that every client — this console, Admin, or an
 * externally built one — renders the same estate from the same contract. This file does exactly one thing the package
 * must not do: it names *this* application's committed inventory. Swap the imports and the package serves another
 * client unchanged.
 *
 * Every figure traces to one of two committed artefacts (`service-inventory.generated.json`,
 * `provisioned-catalog.generated.ts`). Nothing is probed at runtime, so a figure can never claim health it has not read.
 */
export type {
  ControlPlaneRead,
  EstateRung,
  Figure,
  FigureState,
  PanelRow,
} from "@spineworkspace/platform-console";

export function readControlPlane(): ControlPlaneRead {
  return buildControlPlane({
    services: SERVICE_INVENTORY.services,
    summary: summariseServices(),
    capabilities: PROVISIONED_CAPABILITIES,
    hosts: PROVISIONED_HOSTS,
    mcpServers: PROVISIONED_MCP_SERVERS,
  });
}
