/**
 * @integratewise/service-capability
 * Capability resolution and execution runtime service.
 */

import type { CapabilityBinding } from "@integratewise/capability";

export async function resolveCapability(capabilityId: string): Promise<CapabilityBinding> {
  return {
    capabilityId,
    provider: "mcp",
    endpoint: `/api/mcp/capabilities/${capabilityId}`,
    requiresGovernance: true,
  };
}
