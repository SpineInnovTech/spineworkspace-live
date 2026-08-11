/**
 * @integratewise/capability
 * Canonical capability semantics and binding definitions.
 */

export interface CapabilityBinding {
  capabilityId: string;
  provider: "mcp" | "rest" | "native" | "internal";
  endpoint: string;
  requiresGovernance: boolean;
}
