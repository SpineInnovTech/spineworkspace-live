import "server-only";

import { readGatewayCollection, type GatewayCollectionResult } from "./gateway-collection";

type Viewer = {
  tenantId: string;
  workspaceId?: string;
  profile: string;
  via: "session" | "api-key";
};

/** Marketplace listings. Publication belongs to spine-marketplace; this read is discovery only. */
export function readMarketplace(
  viewer: Viewer,
  request?: Request
): Promise<GatewayCollectionResult> {
  // Source serves `/api/v1/marketplace/apps` (gateway/src/index.ts). It is not yet in the deployed
  // OpenAPI document, so the screen states the refusal until a Gateway release carries it.
  return readGatewayCollection(viewer, "/api/v1/marketplace/apps", request);
}
