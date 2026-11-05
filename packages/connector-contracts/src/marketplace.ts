/**
 * Connector Marketplace — canonical connection contract.
 *
 * A connector connection is described by four INDEPENDENT facts. They are not
 * a single status ladder: a connection can be connected and not executable, or
 * executable and not ingestible, or ingestible and not persistent. Collapsing
 * them into one "connected" badge is the failure this contract exists to stop.
 *
 *   connected   — an authorization exists and is currently valid
 *   executable  — at least one enabled capability route resolves through it
 *   ingestible  — granted scopes permit reading source data into the Spine
 *   persistent  — the Spine store has independently read back landed records
 *
 * Installation is not execution authority: a marketplace installation record
 * never by itself makes a connection executable.
 *
 * Credentials are never carried here. `credentialRef` is an opaque pointer to
 * custody held elsewhere; no token, secret, or host credential is copied.
 */

import { z } from "zod";

// ============================================================================
// ENUMERATIONS
// ============================================================================

/** Managed = provisioned by SpineWorkspace. Own = the customer's own connector. */
export type ConnectorKind = "managed" | "own";

/** Tri-state fact. `unknown` is a real answer, not a placeholder for `no`. */
export type FactState = "yes" | "no" | "unknown";

export type ConnectionAuthorizationStatus = "active" | "expired" | "revoked" | "degraded";

export type ConnectionHealth =
  | "healthy"
  | "degraded"
  | "expired"
  | "suspended"
  | "configuration-required"
  | "unknown";

export type ConnectionTransport = "mcp" | "host_api" | "native_oauth" | "local" | "a2a";

export type ConnectionGrantStatus =
  | "active"
  | "pending-approval"
  | "denied"
  | "revoked"
  | "expired"
  | "restricted";

export type ConsumerKind = "host" | "agent" | "service" | "external-app";

export type ConsumerStatus = "active" | "revoked";

export type ProvenanceSource = "marketplace" | "host-discovery" | "manual";

export type OwnerKind = "user" | "service" | "tenant";

export type CapabilityRiskClass = "read" | "draft" | "internal_write" | "external_write";

// ============================================================================
// FACTS
// ============================================================================

export interface FactEvidence {
  /** Which authority produced this observation (e.g. "spine-store.readback"). */
  source: string;
  /** ISO timestamp of the observation. */
  observedAt: string;
  /** Optional opaque reference to the evidence record. */
  ref?: string;
}

export interface ConnectionFact {
  state: FactState;
  /** Human-readable reason. Always present, including for `yes`. */
  reason: string;
  evidence?: FactEvidence;
}

export interface ConnectionFacts {
  connected: ConnectionFact;
  executable: ConnectionFact;
  ingestible: ConnectionFact;
  persistent: ConnectionFact;
}

/** Raw observations the facts are derived from. Never persisted as facts. */
export interface FactInputs {
  authorizationStatus: ConnectionAuthorizationStatus;
  health: ConnectionHealth;
  revokedAt: string | null;
  grantedScopes: string[];
  /** Count of ENABLED capability routes bound to this connection. */
  enabledCapabilityRouteCount: number;
  /** Count of granted scopes that permit reading source data. */
  ingestibleScopeCount: number;
  /** Independent readback from the Spine store. Absent means unverified. */
  persistenceReadback: {
    verifiedAt: string | null;
    recordCount: number | null;
    source: string;
  } | null;
}

/**
 * Derive the four independent facts from raw observations.
 *
 * Pure and total: every input produces a fact with a reason. Downstream owners
 * (Capability Fabric reads `executable`, the Projection Engine reads
 * `persistent`) consume these rather than re-deriving their own truth.
 */
export function deriveConnectionFacts(input: FactInputs): ConnectionFacts {
  const revoked = input.revokedAt !== null || input.authorizationStatus === "revoked";

  const connected: ConnectionFact = revoked
    ? {
        state: "no",
        reason: "Authorization was revoked; the connection holds no live grant.",
        evidence: { source: "connector-marketplace.authorization", observedAt: input.revokedAt ?? "" },
      }
    : input.authorizationStatus === "active"
      ? {
          state: "yes",
          reason: "An active authorization exists for this connection.",
          evidence: { source: "connector-marketplace.authorization", observedAt: "" },
        }
      : input.authorizationStatus === "expired"
        ? {
            state: "no",
            reason: "Authorization expired and must be re-consented.",
            evidence: { source: "connector-marketplace.authorization", observedAt: "" },
          }
        : {
            state: "unknown",
            reason: "Authorization is degraded; validity could not be confirmed.",
            evidence: { source: "connector-marketplace.authorization", observedAt: "" },
          };

  const executable: ConnectionFact =
    connected.state !== "yes"
      ? {
          state: "unknown",
          reason: "Executability cannot be established without a live authorization.",
        }
      : input.enabledCapabilityRouteCount > 0
        ? {
            state: "yes",
            reason: `${input.enabledCapabilityRouteCount} enabled capability route${
              input.enabledCapabilityRouteCount === 1 ? "" : "s"
            } resolve through this connection.`,
            evidence: { source: "capability-fabric.routes", observedAt: "" },
          }
        : {
            state: "no",
            reason:
              "Connected, but no enabled capability route resolves through it — installation is not execution authority.",
            evidence: { source: "capability-fabric.routes", observedAt: "" },
          };

  const ingestible: ConnectionFact =
    connected.state !== "yes"
      ? {
          state: "unknown",
          reason: "Ingestion permission cannot be established without a live authorization.",
        }
      : input.ingestibleScopeCount > 0
        ? {
            state: "yes",
            reason: `${input.ingestibleScopeCount} granted scope${
              input.ingestibleScopeCount === 1 ? "" : "s"
            } permit reading source data.`,
            evidence: { source: "connector-marketplace.grant", observedAt: "" },
          }
        : {
            state: "no",
            reason: "No granted scope permits reading source data into the Spine.",
            evidence: { source: "connector-marketplace.grant", observedAt: "" },
          };

  const readback = input.persistenceReadback;
  const persistent: ConnectionFact =
    !readback || !readback.verifiedAt
      ? {
          state: "unknown",
          reason: "No independent readback from the Spine store; persistence is unverified.",
        }
      : (readback.recordCount ?? 0) > 0
        ? {
            state: "yes",
            reason: `${readback.recordCount} record${
              readback.recordCount === 1 ? "" : "s"
            } read back from the Spine store.`,
            evidence: {
              source: readback.source,
              observedAt: readback.verifiedAt,
            },
          }
        : {
            state: "no",
            reason: "Readback found no landed records for this connection.",
            evidence: { source: readback.source, observedAt: readback.verifiedAt },
          };

  return { connected, executable, ingestible, persistent };
}

// ============================================================================
// CONNECTION RECORD
// ============================================================================

export interface ConnectorOwner {
  actorId: string;
  kind: OwnerKind;
  displayName?: string;
}

export interface ConnectorProvenance {
  source: ProvenanceSource;
  discoveredAt: string;
  hostId?: string;
  installationId?: string;
  evidenceRef?: string;
}

export interface ConnectorGrant {
  grantId: string;
  connectionId: string;
  tenantId: string;
  scopes: string[];
  status: ConnectionGrantStatus;
  consent: Record<string, unknown>;
  grantedBy: string;
  grantedAt: string;
  expiresAt?: string;
  revokedAt?: string;
  revokedBy?: string;
  revokeReason?: string;
}

export interface AuthorizedConsumer {
  consumerId: string;
  connectionId: string;
  kind: ConsumerKind;
  ref: string;
  label: string;
  status: ConsumerStatus;
  addedBy: string;
  addedAt: string;
  revokedAt?: string;
}

export interface CapabilityRoute {
  routeId: string;
  connectionId: string;
  capabilityId: string;
  operation: string;
  riskClass: CapabilityRiskClass;
  requiresApproval: boolean;
  enabled: boolean;
}

export interface ConnectorConnection {
  connectionId: string;
  tenantId: string;
  workspaceId: string;
  provider: string;
  kind: ConnectorKind;
  displayName: string;
  transport: ConnectionTransport;
  owner: ConnectorOwner;
  provenance: ConnectorProvenance;
  authorizationStatus: ConnectionAuthorizationStatus;
  health: ConnectionHealth;
  grantedScopes: string[];
  requestedScopes: string[];
  /** Opaque custody pointer. Never a token. */
  credentialRef?: string;
  capabilityVersion: string;
  facts: ConnectionFacts;
  grants: ConnectorGrant[];
  consumers: AuthorizedConsumer[];
  capabilityRoutes: CapabilityRoute[];
  createdAt: string;
  updatedAt: string;
  revokedAt?: string;
  revokedBy?: string;
  revokeReason?: string;
}

// ============================================================================
// REQUEST / RESPONSE SCHEMAS
// ============================================================================

const scopeSchema = z.string().trim().min(1).max(256);

export const CapabilityRequestSchema = z.object({
  capabilityId: z.string().trim().min(1).max(256),
  operation: z.string().trim().min(1).max(256),
  riskClass: z.enum(["read", "draft", "internal_write", "external_write"]),
  requiresApproval: z.boolean().default(true),
  enabled: z.boolean().default(true),
});

export const ConsumerRequestSchema = z.object({
  kind: z.enum(["host", "agent", "service", "external-app"]),
  ref: z.string().trim().min(1).max(256),
  label: z.string().trim().min(1).max(256),
});

export const ConnectConnectionSchema = z.object({
  provider: z.string().trim().min(1).max(128),
  kind: z.enum(["managed", "own"]).default("managed"),
  displayName: z.string().trim().min(1).max(256),
  workspaceId: z.string().trim().min(1).max(256),
  transport: z.enum(["mcp", "host_api", "native_oauth", "local", "a2a"]),
  requestedScopes: z.array(scopeSchema).max(128).default([]),
  grantedScopes: z.array(scopeSchema).max(128).default([]),
  consent: z.record(z.unknown()).default({}),
  credentialRef: z.string().trim().max(512).optional(),
  capabilityVersion: z.string().trim().min(1).max(64).default("1"),
  provenance: z
    .object({
      source: z.enum(["marketplace", "host-discovery", "manual"]),
      hostId: z.string().trim().max(256).optional(),
      installationId: z.string().trim().max(256).optional(),
      evidenceRef: z.string().trim().max(512).optional(),
    })
    .default({ source: "marketplace" }),
  capabilities: z.array(CapabilityRequestSchema).max(256).default([]),
  authorizedConsumers: z.array(ConsumerRequestSchema).max(64).default([]),
});

export type ConnectConnectionInput = z.infer<typeof ConnectConnectionSchema>;

export const RevokeConnectionSchema = z.object({
  reason: z.string().trim().min(1).max(512),
});

export type RevokeConnectionInput = z.infer<typeof RevokeConnectionSchema>;

export const AuthorizeConsumerSchema = ConsumerRequestSchema;
export type AuthorizeConsumerInput = z.infer<typeof AuthorizeConsumerSchema>;

export const PersistenceReadbackSchema = z.object({
  verifiedAt: z.string().datetime(),
  recordCount: z.number().int().min(0).nullable(),
  source: z.string().trim().min(1).max(256),
});

export type PersistenceReadbackInput = z.infer<typeof PersistenceReadbackSchema>;

// ============================================================================
// SCOPE CLASSIFICATION
// ============================================================================

/**
 * Scopes that permit reading source data into the Spine. Deliberately
 * conservative: an unrecognised scope is NOT treated as ingestible, so a
 * connection never claims ingestion permission it was not granted.
 */
const INGESTIBLE_SCOPE_PATTERN = /(^|[.:_-])(read|readonly|read_only|list|export|sync)([.:_-]|$)/i;

export function isIngestibleScope(scope: string): boolean {
  return INGESTIBLE_SCOPE_PATTERN.test(scope);
}

export function countIngestibleScopes(scopes: readonly string[]): number {
  return scopes.filter(isIngestibleScope).length;
}
