import "server-only";

import { createRuntimeId } from "@spineworkspace/projection-contracts";

import { appendAudit } from "./audit";
import {
  activationBlockers,
  diffPayloads,
  hashPayload,
  isValid,
  newEntries,
  validatePayload,
} from "./config-rules";
import { query, transaction } from "./db";
import { getGatewaySessionCredential } from "../session";
import type {
  BoardActor,
  ConfigActivationInput,
  ConfigImpactPreview,
  ConfigObservation,
  ConfigValidation,
  ConfigVersion,
  ConfigVersionStatus,
} from "./types";

/**
 * Versioned workspace configuration.
 *
 * Lifecycle: draft → validated → active → observed.
 *
 * The invariants the Board must never break:
 *  - Saving a draft can never produce an `active` version.
 *  - Activation requires a `validated` version whose stored hash still matches
 *    its payload, so an approval is bound to an exact plan version.
 *  - `observed` is only ever written from an independent readback, never from
 *    the activation call itself.
 *  - A failed activation leaves the version `validated` and records a failed
 *    audit event; nothing downstream may render it healthy.
 */

interface ConfigRow {
  id: string;
  tenant_id: string;
  workspace_id: string;
  version: number;
  status: string;
  payload: Record<string, unknown>;
  payload_hash: string;
  validation: ConfigValidation | null;
  observation: ConfigObservation | null;
  created_by: string;
  created_at: Date | string;
  validated_at: Date | string | null;
  activated_at: Date | string | null;
  superseded_at: Date | string | null;
  rollback_of: string | null;
}

function iso(value: Date | string | null): string | null {
  if (value === null) return null;
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function toVersion(row: ConfigRow): ConfigVersion {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    workspaceId: row.workspace_id,
    version: row.version,
    status: row.status as ConfigVersionStatus,
    payload: row.payload,
    payloadHash: row.payload_hash,
    validation: row.validation,
    observation: row.observation,
    createdBy: row.created_by,
    createdAt: iso(row.created_at) ?? new Date(0).toISOString(),
    validatedAt: iso(row.validated_at),
    activatedAt: iso(row.activated_at),
    supersededAt: iso(row.superseded_at),
    rollbackOf: row.rollback_of,
  };
}

export { canonicalJson, hashPayload, validatePayload } from "./config-rules";

// ---------------------------------------------------------------------------
// Reads
// ---------------------------------------------------------------------------

export async function listVersions(actor: BoardActor): Promise<ConfigVersion[]> {
  const rows = await query<ConfigRow>(
    `SELECT * FROM platform_board.config_versions
      WHERE tenant_id = $1 AND workspace_id = $2
      ORDER BY version DESC
      LIMIT 200`,
    [actor.tenantId, actor.workspaceId]
  );
  return rows.map(toVersion);
}

export async function getVersion(actor: BoardActor, id: string): Promise<ConfigVersion | null> {
  const rows = await query<ConfigRow>(
    `SELECT * FROM platform_board.config_versions
      WHERE tenant_id = $1 AND workspace_id = $2 AND id = $3`,
    [actor.tenantId, actor.workspaceId, id]
  );
  return rows[0] ? toVersion(rows[0]) : null;
}

export async function getActiveVersion(actor: BoardActor): Promise<ConfigVersion | null> {
  const rows = await query<ConfigRow>(
    `SELECT * FROM platform_board.config_versions
      WHERE tenant_id = $1 AND workspace_id = $2 AND status IN ('active', 'observed')
      ORDER BY version DESC
      LIMIT 1`,
    [actor.tenantId, actor.workspaceId]
  );
  return rows[0] ? toVersion(rows[0]) : null;
}

// ---------------------------------------------------------------------------
// Writes
// ---------------------------------------------------------------------------

export async function createDraft(
  actor: BoardActor,
  payload: Record<string, unknown>,
  options: { rollbackOf?: string } = {}
): Promise<ConfigVersion> {
  return transaction(JSON.stringify([actor.tenantId, actor.workspaceId]), async () => {
    const nextRows = await query<{ next: number }>(
      `SELECT COALESCE(MAX(version), 0) + 1 AS next
       FROM platform_board.config_versions
      WHERE tenant_id = $1 AND workspace_id = $2`,
      [actor.tenantId, actor.workspaceId]
    );
    const version = Number(nextRows[0]?.next ?? 1);
    const id = createRuntimeId("cfg");

    const rows = await query<ConfigRow>(
      `INSERT INTO platform_board.config_versions
       (id, tenant_id, workspace_id, version, status, payload, payload_hash,
        created_by, rollback_of)
     VALUES ($1, $2, $3, $4, 'draft', $5::jsonb, $6, $7, $8)
     RETURNING *`,
      [
        id,
        actor.tenantId,
        actor.workspaceId,
        version,
        JSON.stringify(payload),
        hashPayload(payload),
        actor.userId,
        options.rollbackOf ?? null,
      ]
    );

    await appendAudit(actor, {
      action: options.rollbackOf ? "configuration.rollback.draft" : "configuration.draft.create",
      targetType: "config_version",
      targetId: id,
      outcome: "succeeded",
      detail: { version, rollbackOf: options.rollbackOf ?? null },
    });

    return toVersion(rows[0]);
  });
}

export async function validateVersion(
  actor: BoardActor,
  id: string
): Promise<{ version: ConfigVersion; validation: ConfigValidation }> {
  return transaction(JSON.stringify([actor.tenantId, actor.workspaceId]), async () => {
    const current = await getVersion(actor, id);
    if (!current) throw new BoardNotFoundError("Configuration version not found.");
    if (current.status !== "draft") {
      throw new BoardConflictError(
        `Only a draft can be validated; this version is ${current.status}.`
      );
    }

    const issues = validatePayload(current.payload);
    const validation: ConfigValidation = {
      valid: isValid(issues),
      issues,
      validatedAt: new Date().toISOString(),
      validatedBy: actor.userId,
    };

    const rows = await query<ConfigRow>(
      `UPDATE platform_board.config_versions
        SET status = $1, validation = $2::jsonb, validated_at = now(),
            payload_hash = $3
      WHERE tenant_id = $4 AND workspace_id = $5 AND id = $6
      RETURNING *`,
      [
        validation.valid ? "validated" : "rejected",
        JSON.stringify(validation),
        hashPayload(current.payload),
        actor.tenantId,
        actor.workspaceId,
        id,
      ]
    );

    await appendAudit(actor, {
      action: "configuration.validate",
      targetType: "config_version",
      targetId: id,
      outcome: validation.valid ? "succeeded" : "failed",
      detail: { issues: issues.length, valid: validation.valid },
    });

    return { version: toVersion(rows[0]), validation };
  });
}

export async function previewImpact(
  actor: BoardActor,
  id: string,
  request?: Request
): Promise<ConfigImpactPreview> {
  const target = await getVersion(actor, id);
  if (!target) throw new BoardNotFoundError("Configuration version not found.");
  const active = await getActiveVersion(actor);

  const before = active?.payload ?? {};
  const after = target.payload;
  const changes = diffPayloads(before, after);
  const blockers = activationBlockers(target);
  if (!["owner", "admin"].includes(actor.role))
    blockers.push("Workspace metadata apply requires owner or admin membership.");
  let runtimeRevision: string | null = null;
  try {
    runtimeRevision = (await readOwner(actor, request)).revision;
  } catch {
    blockers.push(
      "The workspace owner could not provide a current baseline. Refresh before applying."
    );
  }

  return {
    versionId: target.id,
    payloadHash: hashPayload(target.payload),
    activeVersionId: active?.id ?? null,
    runtimeRevision,
    changes,
    affectedCapabilities: newEntries(before.capabilities, after.capabilities),
    affectedConnections: newEntries(before.connections, after.connections),
    requiresActivation: changes.length > 0,
    blockers,
  };
}

export class BoardNotFoundError extends Error {
  readonly status = 404;
  constructor(message: string) {
    super(message);
    this.name = "BoardNotFoundError";
  }
}

export class BoardConflictError extends Error {
  readonly status = 409;
  constructor(message: string) {
    super(message);
    this.name = "BoardConflictError";
  }
}

export class BoardBlockedError extends Error {
  readonly status = 409;
  constructor(
    message: string,
    readonly reason: string
  ) {
    super(message);
    this.name = "BoardBlockedError";
  }
}

// ---------------------------------------------------------------------------
// Activation
// ---------------------------------------------------------------------------

interface OwnerObservation {
  tenantId: string;
  workspaceId: string;
  source: "tenants.workspace";
  revision: string;
  payloadHash: string;
  payload: Record<string, unknown>;
  state: "verified" | "drifted" | "unmanaged";
  observedAt: string;
  configuration: { versionId: string; version: number; payloadHash: string } | null;
}

function object(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

async function ownerRequest(
  actor: BoardActor,
  operation: "apply" | "observed",
  body?: unknown,
  request?: Request
): Promise<Record<string, unknown>> {
  const base = (process.env.IW_GATEWAY_URL ?? process.env.NEXT_PUBLIC_IW_API_URL ?? "")
    .trim()
    .replace(/\/+$/, "");
  const credential = await getGatewaySessionCredential();
  // The Board actor has already been verified. Local API keys are not Gateway
  // session credentials, even when the request also carries a browser cookie.
  const authorization = credential ? `Bearer ${credential}` : request?.headers.get("authorization");
  if (actor.via !== "session" || !base || !authorization?.startsWith("Bearer "))
    throw new BoardBlockedError(
      "A configured Gateway and current session are required.",
      "owner_unavailable"
    );
  const path = `/api/v1/tenants/v1/tenants/${encodeURIComponent(actor.tenantId)}/workspaces/${encodeURIComponent(actor.workspaceId)}/configuration/${operation}`;
  const response = await fetch(`${base}${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      authorization,
      "x-tenant-id": actor.tenantId,
      "x-user-id": actor.userId,
      "x-trace-id": actor.traceId,
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok)
    throw new BoardBlockedError(
      `Workspace owner rejected ${operation} (HTTP ${response.status}). Refresh the impact preview before retrying.`,
      "owner_rejected"
    );
  const result = object(await response.json());
  if (
    !result ||
    result.tenantId !== actor.tenantId ||
    result.workspaceId !== actor.workspaceId ||
    result.source !== "tenants.workspace"
  ) {
    throw new BoardBlockedError(
      "Workspace owner returned a mismatched scope or source.",
      "owner_evidence_invalid"
    );
  }
  return result;
}

async function readOwner(actor: BoardActor, request?: Request): Promise<OwnerObservation> {
  const body = await ownerRequest(actor, "observed", undefined, request);
  const payload = object(body.payload);
  const configuration = body.configuration === null ? null : object(body.configuration);
  const observedAt = typeof body.observedAt === "string" ? Date.parse(body.observedAt) : NaN;
  if (
    typeof body.revision !== "string" ||
    !/^[a-f0-9]{64}$/.test(body.revision) ||
    !payload ||
    hashPayload(payload) !== body.payloadHash ||
    !["verified", "drifted", "unmanaged"].includes(String(body.state)) ||
    !Number.isFinite(observedAt) ||
    observedAt > Date.now() + 10_000 ||
    Date.now() - observedAt > 60_000 ||
    (body.configuration !== null &&
      (!configuration ||
        typeof configuration.versionId !== "string" ||
        !Number.isSafeInteger(configuration.version) ||
        typeof configuration.payloadHash !== "string"))
  ) {
    throw new BoardBlockedError(
      "Workspace owner returned invalid or stale readback evidence.",
      "owner_evidence_invalid"
    );
  }
  return body as unknown as OwnerObservation;
}

export async function activateVersion(
  actor: BoardActor,
  id: string,
  input: ConfigActivationInput,
  request?: Request
): Promise<{ version: ConfigVersion; applied: boolean; detail: string }> {
  try {
    return await transaction(JSON.stringify([actor.tenantId, actor.workspaceId]), async () => {
      const target = await getVersion(actor, id);
      if (!target) throw new BoardNotFoundError("Configuration version not found.");
      const blockers = activationBlockers(target);
      if (blockers.length) throw new BoardConflictError(blockers.join(" "));
      const active = await getActiveVersion(actor);
      if (
        target.payloadHash !== input.payloadHash ||
        (active?.id ?? null) !== input.expectedActiveVersionId ||
        !/^[a-f0-9]{64}$/.test(input.expectedRuntimeRevision)
      ) {
        throw new BoardConflictError(
          "The reviewed version or active baseline changed. Refresh the impact preview."
        );
      }
      if (!["owner", "admin"].includes(actor.role))
        throw new BoardBlockedError(
          "Workspace metadata apply requires owner or admin membership.",
          "role_denied"
        );
      const result = await ownerRequest(
        actor,
        "apply",
        {
          versionId: target.id,
          version: target.version,
          payloadHash: target.payloadHash,
          payload: target.payload,
          expectedRevision: input.expectedRuntimeRevision,
        },
        request
      );
      const receipt = object(result.configuration);
      if (
        result.applied !== true ||
        result.payloadHash !== target.payloadHash ||
        receipt?.versionId !== target.id ||
        receipt.version !== target.version ||
        receipt.payloadHash !== target.payloadHash
      ) {
        throw new BoardBlockedError(
          "Workspace owner did not confirm this exact version and hash.",
          "owner_evidence_invalid"
        );
      }
      await query(
        `UPDATE platform_board.config_versions SET status = 'superseded', superseded_at = now()
        WHERE tenant_id = $1 AND workspace_id = $2 AND status IN ('active', 'observed') AND id <> $3`,
        [actor.tenantId, actor.workspaceId, id]
      );
      const rows = await query<ConfigRow>(
        `UPDATE platform_board.config_versions SET status = 'active', activated_at = now(), observation = NULL
        WHERE tenant_id = $1 AND workspace_id = $2 AND id = $3 AND status = 'validated' AND payload_hash = $4 RETURNING *`,
        [actor.tenantId, actor.workspaceId, id, target.payloadHash]
      );
      if (!rows[0])
        throw new BoardConflictError(
          "Configuration changed during apply. Refresh before retrying."
        );
      await appendAudit(actor, {
        action: "configuration.activate",
        targetType: "config_version",
        targetId: id,
        outcome: "succeeded",
        detail: {
          payloadHash: target.payloadHash,
          version: target.version,
          owner: "tenants.workspace",
          expectedRevision: input.expectedRuntimeRevision,
        },
      });
      return {
        version: toVersion(rows[0]),
        applied: true,
        detail:
          "Workspace name applied. Independent readback is still required; this does not activate connections or establish runtime readiness.",
      };
    });
  } catch (error) {
    await appendAudit(actor, {
      action: "configuration.activate",
      targetType: "config_version",
      targetId: id,
      outcome: "failed",
      detail: { reason: error instanceof Error ? error.message : "Apply could not be confirmed" },
    });
    throw error;
  }
}

/** Independent owner readback; an acknowledgement or stored desired hash cannot satisfy it. */
export async function observeActive(
  actor: BoardActor,
  request?: Request
): Promise<{ version: ConfigVersion | null; observation: ConfigObservation }> {
  return transaction(JSON.stringify([actor.tenantId, actor.workspaceId]), async () => {
    const active = await getActiveVersion(actor);
    if (!active) throw new BoardNotFoundError("There is no active configuration to observe.");
    let observation: ConfigObservation;
    try {
      const observed = await readOwner(actor, request);
      const matches =
        observed.state === "verified" &&
        observed.payloadHash === active.payloadHash &&
        observed.configuration?.versionId === active.id &&
        observed.configuration.version === active.version &&
        observed.configuration.payloadHash === active.payloadHash;
      observation = {
        state: matches ? "verified" : "partial",
        source: observed.source,
        observedAt: observed.observedAt,
        detail: matches
          ? "The workspace owner independently read the applied workspace name and exact version. Runtime readiness is not assessed."
          : "Current workspace metadata or owner version differs from the active Board version.",
      };
    } catch {
      observation = {
        state: "unverified",
        source: "tenants.workspace",
        observedAt: new Date().toISOString(),
        detail:
          "Current scoped workspace metadata could not be independently verified. Refresh and observe again.",
      };
    }
    const rows = await query<ConfigRow>(
      `UPDATE platform_board.config_versions SET observation = $1::jsonb,
      status = CASE WHEN $2 = 'verified' THEN 'observed' ELSE 'active' END
      WHERE tenant_id = $3 AND workspace_id = $4 AND id = $5 AND status IN ('active', 'observed') RETURNING *`,
      [JSON.stringify(observation), observation.state, actor.tenantId, actor.workspaceId, active.id]
    );
    if (!rows[0]) throw new BoardConflictError("Active configuration changed during observation.");
    await appendAudit(actor, {
      action: "configuration.observe",
      targetType: "config_version",
      targetId: active.id,
      outcome: observation.state === "verified" ? "succeeded" : "blocked",
      detail: { state: observation.state, detail: observation.detail },
    });
    return { version: toVersion(rows[0]), observation };
  });
}

/** Rollback is a new draft that must be validated, reviewed and applied anew. */
export async function rollbackTo(actor: BoardActor, id: string): Promise<ConfigVersion> {
  const source = await getVersion(actor, id);
  if (!source) throw new BoardNotFoundError("Configuration version not found.");
  if (!source.activatedAt)
    throw new BoardConflictError(
      "Only a previously applied version can be restored as a rollback draft."
    );
  return createDraft(actor, source.payload, { rollbackOf: source.id });
}
