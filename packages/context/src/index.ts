/**
 * @integratewise/context
 * Canonical context contracts and frame definitions.
 */

export interface ContextFrame {
  tenantId: string;
  workspaceId: string;
  roleId: string;
  domain: string;
  entityId?: string;
  timestamp: string;
}
