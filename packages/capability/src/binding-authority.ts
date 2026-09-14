import type {
  Connection,
  ConnectionBinding,
  ConnectionBindingAuthorizationStatus,
  ConnectionBindingHealth,
  ConnectionStatus,
} from "./contracts";

/**
 * The non-secret authority projection Governance needs after resolution.
 *
 * Operational `Connection` and federated `ConnectionBinding` are deliberately
 * distinct lifecycle models. This union preserves that distinction instead of
 * coercing one into the other while still giving Governance one structural
 * input for tenant/workspace/scope and usability checks.
 */
export type ExecutionBindingAuthority =
  | OperationalConnectionAuthority
  | HostConnectionBindingAuthority;

export interface OperationalConnectionAuthority {
  readonly kind: "operational_connection";
  readonly id: string;
  readonly tenantId: string;
  readonly workspaceId: string;
  readonly grantedScopes: readonly string[];
  readonly status: ConnectionStatus;
}

export interface HostConnectionBindingAuthority {
  readonly kind: "host_binding";
  readonly id: string;
  readonly tenantId: string;
  readonly workspaceId: string;
  readonly grantedScopes: readonly string[];
  readonly authorizationStatus: ConnectionBindingAuthorizationStatus;
  readonly health: ConnectionBindingHealth;
  readonly expiresAt?: string;
}

export function bindingAuthorityFromConnection(
  connection: Connection,
): OperationalConnectionAuthority {
  return Object.freeze({
    kind: "operational_connection",
    id: connection.id,
    tenantId: connection.tenantId,
    workspaceId: connection.workspaceId,
    grantedScopes: Object.freeze([...connection.grantedScopes]),
    status: connection.status,
  });
}

export function bindingAuthorityFromHostBinding(
  binding: ConnectionBinding,
): HostConnectionBindingAuthority {
  return Object.freeze({
    kind: "host_binding",
    id: binding.id,
    tenantId: binding.tenantId,
    workspaceId: binding.workspaceId,
    grantedScopes: Object.freeze([...binding.grantedScopes]),
    authorizationStatus: binding.authorizationStatus,
    health: binding.health,
    expiresAt: binding.expiresAt,
  });
}

/**
 * Fail-closed usability check. This does not make a governance decision; it
 * only answers whether the already-selected execution binding remains eligible
 * to be evaluated.
 */
export function bindingAuthorityIsUsable(
  authority: ExecutionBindingAuthority,
  now: Date = new Date(),
): boolean {
  if (authority.kind === "operational_connection") {
    return authority.status === "healthy";
  }

  if (authority.authorizationStatus !== "active" || authority.health !== "healthy") {
    return false;
  }
  if (authority.expiresAt && Date.parse(authority.expiresAt) <= now.getTime()) {
    return false;
  }
  return true;
}

/** Stable reason code for Governance when the selected binding is unusable. */
export function bindingAuthorityFailureCode(
  authority: ExecutionBindingAuthority,
  now: Date = new Date(),
): string | null {
  if (authority.kind === "operational_connection") {
    return authority.status === "healthy" ? null : `connection_${authority.status}`;
  }

  if (authority.authorizationStatus !== "active") {
    return `host_authorization_${authority.authorizationStatus}`;
  }
  if (authority.health !== "healthy") {
    return `host_binding_${authority.health}`;
  }
  if (authority.expiresAt && Date.parse(authority.expiresAt) <= now.getTime()) {
    return "host_authorization_expired";
  }
  return null;
}
