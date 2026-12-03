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
  return readGatewayCollection(viewer, "/api/v1/plugins", request);
}
