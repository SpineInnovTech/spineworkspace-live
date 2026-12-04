import "server-only";

import { readGatewayCollection, type GatewayCollectionResult } from "./gateway-collection";

type Viewer = {
  tenantId: string;
  workspaceId?: string;
  profile: string;
  via: "session" | "api-key";
};

/** Plugin packages. A listing never implies installation, entitlement or execution permission. */
export function readPlugins(viewer: Viewer, request?: Request): Promise<GatewayCollectionResult> {
  // Source serves `/api/v1/plugin/install` (gateway/src/ai-plugin-marketplace.ts). Not in the deployed
  // contract yet; the screen refuses honestly rather than inventing packages.
  return readGatewayCollection(viewer, "/api/v1/plugin/install", request);
}
