/**
 * @spineworkspace/service-context
 * Runtime context frame fetching & resolution service.
 */

import type { ContextFrame } from "@spineworkspace/context";

export async function resolveContextFrame(
  tenantId: string,
  workspaceId: string,
  roleId: string,
  domain: string
): Promise<ContextFrame> {
  return {
    tenantId,
    workspaceId,
    roleId,
    domain,
    timestamp: new Date().toISOString(),
  };
}
