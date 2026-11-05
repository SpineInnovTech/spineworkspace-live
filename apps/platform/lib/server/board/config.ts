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
import { query } from "./db";
import type {
  BoardActor,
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
}

export async function validateVersion(
  actor: BoardActor,
  id: string
): Promise<{ version: ConfigVersion; validation: ConfigValidation }> {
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
}

export async function previewImpact(
  actor: BoardActor,
  id: string
): Promise<ConfigImpactPreview> {
  const target = await getVersion(actor, id);
  if (!target) throw new BoardNotFoundError("Configuration version not found.");
  const active = await getActiveVersion(actor);

  const before = active?.payload ?? {};
  const after = target.payload;
  const changes = diffPayloads(before, after);

  return {
    versionId: target.id,
    payloadHash: hashPayload(target.payload),
    changes,
    affectedCapabilities: newEntries(before.capabilities, after.capabilities),
    affectedConnections: newEntries(before.connections, after.connections),
    requiresActivation: changes.length > 0,
    blockers: activationBlockers(target),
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

interface ApplyResult {
  applied: boolean;
  detail: string;
  observation?: ConfigObservation;
}

/**
 * Ask the runtime to apply a configuration version.
 *
 * The Board does not apply configuration itself — the runtime owns execution.
 * When the applier binding is absent the activation is *blocked*, not faked:
 * the version stays `validated` and the UI must show it as not active.
 */
async function applyToRuntime(
  actor: BoardActor,
  version: ConfigVersion
): Promise<ApplyResult> {
  const base = (process.env.IW_GATEWAY_URL ?? process.env.NEXT_PUBLIC_IW_API_URL ?? "").trim();
  if (!base) {
    return {
      applied: false,
      detail:
        "No runtime applier is bound for this deployment (IW_GATEWAY_URL is unset), so the configuration cannot be applied.",
    };
  }

  try {
    const response = await fetch(
      `${base.replace(/\/+$/, "")}/api/v1/workspace/configuration/apply`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-tenant-id": actor.tenantId,
          "x-user-id": actor.userId,
          "x-actor-access": actor.role === "member" || actor.role === "guest" ? "read" : "admin",
          "x-trace-id": actor.traceId,
        },
        body: JSON.stringify({
          tenantId: actor.tenantId,
          workspaceId: actor.workspaceId,
          versionId: version.id,
          version: version.version,
          payloadHash: version.payloadHash,
          payload: version.payload,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(15_000),
      }
    );

    if (response.status === 404 || response.status === 501) {
      return {
        applied: false,
        detail: `The runtime applier is not available at this deployment (HTTP ${response.status}).`,
      };
    }
    if (!response.ok) {
      return {
        applied: false,
        detail: `The runtime rejected the configuration (HTTP ${response.status}).`,
      };
    }

    const body = (await response.json().catch(() => null)) as
      | { applied?: unknown; detail?: unknown; observed?: unknown }
      | null;

    if (body?.applied !== true) {
      return {
        applied: false,
        detail:
          typeof body?.detail === "string"
            ? body.detail
            : "The runtime did not confirm the configuration was applied.",
      };
    }

    return {
      applied: true,
      detail: typeof body.detail === "string" ? body.detail : "Runtime confirmed the apply.",
    };
  } catch (error) {
    return {
      applied: false,
      detail:
        error instanceof Error
          ? `The runtime applier could not be reached: ${error.message}`
          : "The runtime applier could not be reached.",
    };
  }
}

export async function activateVersion(
  actor: BoardActor,
  id: string
): Promise<{ version: ConfigVersion; applied: boolean; detail: string }> {
  const target = await getVersion(actor, id);
  if (!target) throw new BoardNotFoundError("Configuration version not found.");

  if (target.status !== "validated") {
    throw new BoardConflictError(
      `Only a validated version can be activated; this version is ${target.status}.`
    );
  }

  // Bind the activation to the exact document that was validated.
  if (hashPayload(target.payload) !== target.payloadHash) {
    throw new BoardConflictError(
      "The payload no longer matches the validated hash. Re-validate before activating."
    );
  }

  const result = await applyToRuntime(actor, target);

  if (!result.applied) {
    await appendAudit(actor, {
      action: "configuration.activate",
      targetType: "config_version",
      targetId: id,
      outcome: "failed",
      detail: { reason: result.detail, payloadHash: target.payloadHash },
    });
    throw new BoardBlockedError(result.detail, "runtime_apply_failed");
  }

  // Supersede the previous active version, then promote this one. Both writes
  // are scoped by tenant and workspace so a cross-tenant id cannot be touched.
  await query(
    `UPDATE platform_board.config_versions
        SET status = 'superseded', superseded_at = now()
      WHERE tenant_id = $1 AND workspace_id = $2
        AND status IN ('active', 'observed') AND id <> $3`,
    [actor.tenantId, actor.workspaceId, id]
  );

  const rows = await query<ConfigRow>(
    `UPDATE platform_board.config_versions
        SET status = 'active', activated_at = now()
      WHERE tenant_id = $1 AND workspace_id = $2 AND id = $3
      RETURNING *`,
    [actor.tenantId, actor.workspaceId, id]
  );

  await appendAudit(actor, {
    action: "configuration.activate",
    targetType: "config_version",
    targetId: id,
    outcome: "succeeded",
    detail: { payloadHash: target.payloadHash, version: target.version },
  });

  return { version: toVersion(rows[0]), applied: true, detail: result.detail };
}

/**
 * Record an independent readback of the active configuration.
 *
 * `observed` is written only from this path, and only when the readback
 * actually returned evidence. A readback that cannot be performed leaves the
 * version `active` with an `unverified` observation — never `observed`.
 */
export async function observeActive(
  actor: BoardActor
): Promise<{ version: ConfigVersion | null; observation: ConfigObservation }> {
  const active = await getActiveVersion(actor);
  if (!active) {
    throw new BoardNotFoundError("There is no active configuration to observe.");
  }

  const base = (process.env.IW_GATEWAY_URL ?? process.env.NEXT_PUBLIC_IW_API_URL ?? "").trim();
  let observation: ConfigObservation;

  if (!base) {
    observation = {
      state: "unverified",
      detail: "No runtime readback binding is configured for this deployment.",
      observedAt: new Date().toISOString(),
      source: "unbound",
    };
  } else {
    try {
      const response = await fetch(
        `${base.replace(/\/+$/, "")}/api/v1/workspace/configuration/observed`,
        {
          headers: {
            "x-tenant-id": actor.tenantId,
            "x-user-id": actor.userId,
            "x-trace-id": actor.traceId,
          },
          cache: "no-store",
          signal: AbortSignal.timeout(10_000),
        }
      );
      if (!response.ok) {
        observation = {
          state: "unverified",
          detail: `The runtime readback returned HTTP ${response.status}.`,
          observedAt: new Date().toISOString(),
          source: "gateway",
        };
      } else {
        const body = (await response.json().catch(() => null)) as
          | { payloadHash?: unknown; state?: unknown; detail?: unknown }
          | null;
        const matches = body?.payloadHash === active.payloadHash;
        observation = {
          state: matches ? "verified" : "partial",
          detail: matches
            ? "The runtime reports the active payload hash."
            : "The runtime reports a different payload hash than the active version.",
          observedAt: new Date().toISOString(),
          source: "gateway",
        };
      }
    } catch (error) {
      observation = {
        state: "unverified",
        detail:
          error instanceof Error
            ? `The runtime readback could not be reached: ${error.message}`
            : "The runtime readback could not be reached.",
        observedAt: new Date().toISOString(),
        source: "gateway",
      };
    }
  }

  const rows = await query<ConfigRow>(
    `UPDATE platform_board.config_versions
        SET observation = $1::jsonb,
            status = CASE WHEN $2 = 'verified' THEN 'observed' ELSE status END
      WHERE tenant_id = $3 AND workspace_id = $4 AND id = $5
      RETURNING *`,
    [
      JSON.stringify(observation),
      observation.state,
      actor.tenantId,
      actor.workspaceId,
      active.id,
    ]
  );

  await appendAudit(actor, {
    action: "configuration.observe",
    targetType: "config_version",
    targetId: active.id,
    outcome: observation.state === "verified" ? "succeeded" : "blocked",
    detail: { state: observation.state, detail: observation.detail },
  });

  return { version: rows[0] ? toVersion(rows[0]) : null, observation };
}

/**
 * Roll back by creating a new draft from a historical version. History is
 * never rewritten: the old version keeps its status and timestamps.
 */
export async function rollbackTo(
  actor: BoardActor,
  id: string
): Promise<ConfigVersion> {
  const source = await getVersion(actor, id);
  if (!source) throw new BoardNotFoundError("Configuration version not found.");
  if (source.status === "draft" || source.status === "rejected") {
    throw new BoardConflictError(
      `Only a version that was once validated can be rolled back to; this version is ${source.status}.`
    );
  }
  return createDraft(actor, source.payload, { rollbackOf: source.id });
}
