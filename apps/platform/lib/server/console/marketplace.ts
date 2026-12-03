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
  return readGatewayCollection(viewer, "/api/v1/marketplace/listings", request);
}
