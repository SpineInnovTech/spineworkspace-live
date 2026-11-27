/**
 * Governed execution authorization for host handoffs.
 *
 * Founder decision (2026-11-17): Proposal → policy evaluation → independent
 * human approval → short-lived, action-scoped execution authorization → host
 * execution → provider readback → Spine reconciliation. Hosts never approve
 * and never hold open-ended write authority.
 *
 * Identities stay distinct end to end:
 *   initiated_by_user_id   the person the proposal is for (separation of duties keys here)
 *   proposing_host_id      the verified host that proposed on that person's behalf, if any
 *   submitted_by_client_id the OAuth client that submitted the proposal, if any
 *   executing_host_id      the host bound to execute
 *   approved_by_user_id    the independent human approver (never the initiator)
 *
 * The authorization is single-use, expires after EXECUTION_AUTHORIZATION_TTL_MS
 * (never after the package itself) and is bound to the SHA-256 of the exact
 * approved action. Storage: handoff_authorizations
 * (services/intelligence/migrations/0006_handoff_authorizations.sql).
 */

export const EXECUTION_AUTHORIZATION_TTL_MS = 15 * 60_000;

const AUTHORIZATION_COLUMNS = `package_id, tenant_id, workspace_id, initiated_by_user_id, proposing_host_id,
  submitted_by_client_id, executing_host_id, capability_ids, action_target, action_sha256, approval_mode,
  approved_by_user_id, approved_at, authorization_id, authorization_expires_at, claimed_by, claimed_at, created_at`;

export interface HandoffAuthorizationRow {
  package_id: string;
  tenant_id: string;
  workspace_id: string | null;
  initiated_by_user_id: string;
  proposing_host_id: string | null;
  submitted_by_client_id: string | null;
  executing_host_id: string;
  capability_ids: string;
  action_target: string;
  action_sha256: string;
  approval_mode: "human" | "auto_read";
  approved_by_user_id: string | null;
  approved_at: string | null;
  authorization_id: string | null;
  authorization_expires_at: string | null;
  claimed_by: string | null;
  claimed_at: string | null;
  created_at: string;
}

/** Canonical JSON: object keys sorted at every depth; array order kept. */
function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value ?? null);
}

/**
 * The approved action, as stored in a package payload: capabilities (sorted),
 * executing host, kind, target and parameters. The JSON round trip makes the
 * digest identical whether computed from the in-memory payload at prepare or
 * from stored payload_json at approval and claim.
 */
function actionMaterial(payload: unknown): unknown {
  const p = (payload && typeof payload === "object" ? payload : {}) as {
    resolved_routes?: Array<{ capabilityId?: unknown }>;
    executor?: { host?: unknown };
    action?: { kind?: unknown; target?: unknown; params?: unknown };
  };
  const routes = Array.isArray(p.resolved_routes) ? p.resolved_routes : [];
  return JSON.parse(
    JSON.stringify({
      capabilities: routes.map((route) => String(route?.capabilityId ?? "")).sort(),
      executor: String(p.executor?.host ?? ""),
      kind: String(p.action?.kind ?? ""),
      target: String(p.action?.target ?? ""),
      params: p.action?.params ?? {},
    })
  );
}

export async function actionDigest(payload: unknown): Promise<string> {
  const bytes = new TextEncoder().encode(canonicalJson(actionMaterial(payload)));
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** TTL from the moment of authorization, never beyond the package's own expiry. */
export function authorizationExpiry(now: Date, packageExpiresAt?: string | null): string {
  const ttl = now.getTime() + EXECUTION_AUTHORIZATION_TTL_MS;
  const packageExpiry = packageExpiresAt ? Date.parse(packageExpiresAt) : Number.NaN;
  return new Date(Number.isFinite(packageExpiry) ? Math.min(ttl, packageExpiry) : ttl).toISOString();
}

export async function readHandoffAuthorization(
  db: D1Database,
  tenantId: string,
  packageId: string
): Promise<HandoffAuthorizationRow | null> {
  return db
    .prepare(`SELECT ${AUTHORIZATION_COLUMNS} FROM handoff_authorizations WHERE package_id = ? AND tenant_id = ?`)
    .bind(packageId, tenantId)
    .first<HandoffAuthorizationRow>();
}

export interface ProposalAuthorizationInput {
  packageId: string;
  tenantId: string;
  workspaceId?: string | null;
  initiatedByUserId: string;
  proposingHostId?: string | null;
  submittedByClientId?: string | null;
  executingHostId: string;
  capabilityIds: string[];
  target: string;
  actionSha256: string;
  /** Read-class policy approval: the authorization is minted with the proposal. */
  autoApproved: boolean;
  authorizationId: string | null;
  authorizationExpiresAt: string | null;
  now: string;
}

export function proposalAuthorizationStatement(
  db: D1Database,
  input: ProposalAuthorizationInput
): D1PreparedStatement {
  return db
    .prepare(
      `INSERT INTO handoff_authorizations
         (package_id, tenant_id, workspace_id, initiated_by_user_id, proposing_host_id, submitted_by_client_id,
          executing_host_id, capability_ids, action_target, action_sha256, approval_mode,
          approved_by_user_id, approved_at, authorization_id, authorization_expires_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?)`
    )
    .bind(
      input.packageId,
      input.tenantId,
      input.workspaceId || null,
      input.initiatedByUserId,
      input.proposingHostId || null,
      input.submittedByClientId || null,
      input.executingHostId,
      JSON.stringify([...input.capabilityIds].sort()),
      input.target,
      input.actionSha256,
      input.autoApproved ? "auto_read" : "human",
      input.autoApproved ? input.now : null,
      input.autoApproved ? input.authorizationId : null,
      input.autoApproved ? input.authorizationExpiresAt : null,
      input.now
    );
}

export interface HumanApprovalInput {
  packageId: string;
  tenantId: string;
  fromState: string;
  approverUserId: string;
  actionSha256: string;
  authorizationId: string;
  authorizationExpiresAt: string;
  reason: string;
  now: string;
}

/**
 * One D1 transaction: the package moves to APPROVED only while an unminted
 * human authorization for the same action exists and the approver is not the
 * initiator; the authorization is minted only if that move happened; the
 * state log is written only if both did. Callers must require
 * `results[0].meta.changes === 1 && results[1].meta.changes === 1`.
 */
export function humanApprovalStatements(db: D1Database, input: HumanApprovalInput): D1PreparedStatement[] {
  return [
    db
      .prepare(
        `UPDATE handoff_packages SET state = ?, updated_at = ?
          WHERE package_id = ? AND tenant_id = ? AND state = ?
            AND EXISTS (SELECT 1 FROM handoff_authorizations
                         WHERE package_id = ? AND tenant_id = ? AND approval_mode = 'human'
                           AND authorization_id IS NULL AND approved_by_user_id IS NULL
                           AND action_sha256 = ? AND initiated_by_user_id <> ?)`
      )
      .bind(
        "APPROVED",
        input.now,
        input.packageId,
        input.tenantId,
        input.fromState,
        input.packageId,
        input.tenantId,
        input.actionSha256,
        input.approverUserId
      ),
    db
      .prepare(
        `UPDATE handoff_authorizations
            SET approved_by_user_id = ?, approved_at = ?, authorization_id = ?, authorization_expires_at = ?
          WHERE package_id = ? AND tenant_id = ? AND approval_mode = 'human'
            AND authorization_id IS NULL AND changes() = 1`
      )
      .bind(
        input.approverUserId,
        input.now,
        input.authorizationId,
        input.authorizationExpiresAt,
        input.packageId,
        input.tenantId
      ),
    db
      .prepare(
        `INSERT INTO handoff_state_log (id, package_id, from_state, to_state, actor, reason, occurred_at)
         SELECT ?, ?, ?, ?, ?, ?, ? WHERE changes() = 1`
      )
      .bind(
        crypto.randomUUID(),
        input.packageId,
        input.fromState,
        "APPROVED",
        `principal:${input.approverUserId}`,
        input.reason,
        input.now
      ),
  ];
}

/** The reviewable record: who initiated, which host and client, who approved, what is authorized. */
export function governanceView(row: HandoffAuthorizationRow) {
  let capabilityIds: string[] = [];
  try {
    const parsed = JSON.parse(row.capability_ids);
    capabilityIds = Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    capabilityIds = [];
  }
  return {
    initiated_by_user_id: row.initiated_by_user_id,
    proposing_host_id: row.proposing_host_id,
    submitted_by_client_id: row.submitted_by_client_id,
    executing_host_id: row.executing_host_id,
    workspace_id: row.workspace_id,
    capability_ids: capabilityIds,
    action_target: row.action_target,
    action_sha256: row.action_sha256,
    approval_mode: row.approval_mode,
    approved_by_user_id: row.approved_by_user_id,
    approved_at: row.approved_at,
    authorization_id: row.authorization_id,
    authorization_expires_at: row.authorization_expires_at,
    claimed_by: row.claimed_by,
    claimed_at: row.claimed_at,
  };
}
