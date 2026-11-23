import type {
  ConnectionBroker,
  ConnectionOwnershipMode,
  ConnectionRegistryStatus,
  ConnectionSource,
  ConnectionSubject,
  ConnectionVerification,
} from "@spineworkspace/contracts";

/** Console route that forwards to the Gateway's unified connection registry. */
export const CONNECTION_REGISTRY_ROUTE = "/api/v1/integration-manager/connection-registry";

export const CONNECTION_SOURCES = ["organization_installation", "managed_intent", "tenant_connection", "mcp_server"] as const satisfies readonly ConnectionSource[];

/**
 * What the Console shows about one connection. Credential and delegation
 * references stay server-side; the viewer learns whether the grant is theirs.
 */
export interface ConsoleConnection {
  id: string;
  source: ConnectionSource;
  ownershipMode: ConnectionOwnershipMode;
  subject: ConnectionSubject;
  broker: ConnectionBroker;
  providerKey: string;
  grantedScopes: string[] | null;
  status: ConnectionRegistryStatus;
  verification: ConnectionVerification;
  lastVerifiedAt: string | null;
  updatedAt: string;
  yours: boolean;
}

export interface ConsoleConnectionRegistry {
  connections: ConsoleConnection[];
  sources: Record<ConnectionSource, "available" | "unavailable">;
}

const MODES = new Set<ConnectionOwnershipMode>(["platform_managed", "host_managed"]);
const SUBJECTS = new Set<ConnectionSubject>(["user", "organization"]);
const BROKERS = new Set<ConnectionBroker>(["composio", "vercel_connect", "nango", "host", "legacy"]);
const STATUSES = new Set<ConnectionRegistryStatus>(["pending", "active", "degraded", "disabled", "revoked"]);
const VERIFICATIONS = new Set<ConnectionVerification>(["readback", "runtime", "none"]);
const SOURCES = new Set<string>(CONNECTION_SOURCES);
/** Display text from the Gateway (provider keys include MCP server names): bounded, no control characters. */
const text = (value: unknown, max: number): value is string =>
  typeof value === "string" && value.length > 0 && value.length <= max &&
  [...value].every((character) => character.charCodeAt(0) >= 0x20 && character.charCodeAt(0) !== 0x7f);
const MAX_CONNECTIONS = 500;

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("invalid_registry");
  return value as Record<string, unknown>;
}

function time(value: unknown, nullable: boolean): string | null {
  if (value === null && nullable) return null;
  if (typeof value !== "string" || value.length > 40 || Number.isNaN(Date.parse(value))) throw new Error("invalid_registry");
  return value;
}

function connection(value: unknown, viewerId: string): ConsoleConnection {
  const row = record(value);
  const scopes = row.grantedScopes;
  if (!text(row.id, 300) ||
      typeof row.source !== "string" || !SOURCES.has(row.source) ||
      typeof row.ownershipMode !== "string" || !MODES.has(row.ownershipMode as ConnectionOwnershipMode) ||
      typeof row.subject !== "string" || !SUBJECTS.has(row.subject as ConnectionSubject) ||
      typeof row.broker !== "string" || !BROKERS.has(row.broker as ConnectionBroker) ||
      !text(row.providerKey, 200) ||
      typeof row.status !== "string" || !STATUSES.has(row.status as ConnectionRegistryStatus) ||
      typeof row.verification !== "string" || !VERIFICATIONS.has(row.verification as ConnectionVerification) ||
      !(row.actorId === null || typeof row.actorId === "string") ||
      !(scopes === null || (Array.isArray(scopes) && scopes.length <= 100 &&
        scopes.every((scope) => text(scope, 300))))) {
    throw new Error("invalid_registry");
  }
  return {
    id: row.id,
    source: row.source as ConnectionSource,
    ownershipMode: row.ownershipMode as ConnectionOwnershipMode,
    subject: row.subject as ConnectionSubject,
    broker: row.broker as ConnectionBroker,
    providerKey: row.providerKey,
    grantedScopes: scopes === null ? null : [...(scopes as string[])],
    status: row.status as ConnectionRegistryStatus,
    verification: row.verification as ConnectionVerification,
    lastVerifiedAt: time(row.lastVerifiedAt, true),
    updatedAt: time(row.updatedAt, false) as string,
    yours: row.subject === "user" && row.actorId === viewerId,
  };
}

/** Validates the Gateway registry response and keeps only what the Console may show. */
export function projectRegistry(value: unknown, viewerId: string): ConsoleConnectionRegistry {
  const body = record(value);
  const sources = record(body.sources);
  if (!Array.isArray(body.connections) || body.connections.length > MAX_CONNECTIONS) throw new Error("invalid_registry");
  const availability = {} as Record<ConnectionSource, "available" | "unavailable">;
  for (const source of CONNECTION_SOURCES) {
    const state = sources[source];
    if (state !== "available" && state !== "unavailable") throw new Error("invalid_registry");
    availability[source] = state;
  }
  return { connections: body.connections.map((row) => connection(row, viewerId)), sources: availability };
}
