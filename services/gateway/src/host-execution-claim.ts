/** Durable claim ownership at the external host boundary. */
import { actionDigest, readHandoffAuthorization } from "./host-execution-authorization";

export interface HostClaimActor {
  tenantId: string;
  userId: string;
  hostAdapter?: string;
}

export function hostClaimOwner(actor: HostClaimActor): string {
  return `host:${actor.userId}`;
}

export async function activeHostExecutor(db: D1Database, actor: HostClaimActor): Promise<boolean> {
  if (!actor.hostAdapter?.trim() || !actor.userId?.trim()) return false;
  const row = await db
    .prepare(
      `SELECT status FROM tenant_integrations
    WHERE tenant_id = ? AND provider_config_key = ?`
    )
    .bind(actor.tenantId, actor.hostAdapter)
    .first<{ status: string }>();
  return Boolean(
    row &&
    typeof row.status === "string" &&
    ["active", "connected"].includes(row.status.toLowerCase())
  );
}

export async function claimHostExecution(
  db: D1Database,
  actor: HostClaimActor,
  packageId: string,
  now = new Date()
): Promise<
  | { ok: true; claimedAt: string; authorizationId: string }
  | { ok: false; status: 403 | 404 | 409; error: string }
> {
  if (!actor.hostAdapter?.trim())
    return { ok: false, status: 403, error: "bound_host_executor_required" };
  const pkg = await db
    .prepare(
      `SELECT state, adapter_target, expires_at, payload_json FROM handoff_packages
    WHERE package_id = ? AND tenant_id = ?`
    )
    .bind(packageId, actor.tenantId)
    .first<{ state: string; adapter_target: string; expires_at: string; payload_json: string | null }>();
  if (!pkg) return { ok: false, status: 404, error: "handoff_not_found" };
  if (pkg.adapter_target !== `host:${actor.hostAdapter}`)
    return { ok: false, status: 403, error: "host_executor_mismatch" };
  if (pkg.state !== "APPROVED") return { ok: false, status: 409, error: "handoff_not_claimable" };
  const expiry = Date.parse(pkg.expires_at);
  if (!Number.isFinite(expiry) || expiry <= now.getTime())
    return { ok: false, status: 409, error: "handoff_expired" };
  if (!(await activeHostExecutor(db, actor)))
    return { ok: false, status: 403, error: "host_executor_not_connected" };

  // Execution requires the action-scoped authorization minted at approval:
  // bound to this host, unused, unexpired and to the exact approved action.
  const authorization = await readHandoffAuthorization(db, actor.tenantId, packageId);
  if (!authorization?.authorization_id)
    return { ok: false, status: 403, error: "execution_authorization_required" };
  if (authorization.executing_host_id !== actor.hostAdapter)
    return { ok: false, status: 403, error: "host_executor_mismatch" };
  // A host that proposed on a person's behalf executes only for that person.
  if (authorization.proposing_host_id && authorization.initiated_by_user_id !== actor.userId)
    return { ok: false, status: 403, error: "execution_authorization_user_mismatch" };
  if (authorization.claimed_at)
    return { ok: false, status: 409, error: "execution_authorization_used" };
  const authorizationExpiry = Date.parse(authorization.authorization_expires_at || "");
  if (!Number.isFinite(authorizationExpiry) || authorizationExpiry <= now.getTime())
    return { ok: false, status: 409, error: "execution_authorization_expired" };
  let payload: unknown = null;
  try {
    payload = pkg.payload_json ? JSON.parse(pkg.payload_json) : null;
  } catch {
    payload = null;
  }
  if ((await actionDigest(payload)) !== authorization.action_sha256)
    return { ok: false, status: 409, error: "handoff_action_changed" };

  const claimedAt = now.toISOString();
  // All three statements run in one D1 transaction. The package moves only
  // while the authorization is unused and unexpired; the authorization is
  // consumed only if the package moved; the owner log is written only if both
  // happened. A concurrent claimant never acquires execution authority.
  const result = await db.batch([
    db
      .prepare(
        `UPDATE handoff_packages SET state = 'EXECUTING', updated_at = ?
      WHERE package_id = ? AND tenant_id = ? AND state = 'APPROVED' AND adapter_target = ?
        AND expires_at = ? AND julianday(expires_at) > julianday(?)
        AND EXISTS (SELECT 1 FROM tenant_integrations WHERE tenant_id = ? AND provider_config_key = ?
          AND lower(status) IN ('active','connected'))
        AND EXISTS (SELECT 1 FROM handoff_authorizations WHERE package_id = ? AND tenant_id = ?
          AND authorization_id = ? AND executing_host_id = ? AND claimed_at IS NULL
          AND julianday(authorization_expires_at) > julianday(?))`
      )
      .bind(
        claimedAt,
        packageId,
        actor.tenantId,
        pkg.adapter_target,
        pkg.expires_at,
        claimedAt,
        actor.tenantId,
        actor.hostAdapter,
        packageId,
        actor.tenantId,
        authorization.authorization_id,
        actor.hostAdapter,
        claimedAt
      ),
    db
      .prepare(
        `UPDATE handoff_authorizations SET claimed_by = ?, claimed_at = ?
      WHERE package_id = ? AND tenant_id = ? AND authorization_id = ? AND claimed_at IS NULL AND changes() = 1`
      )
      .bind(hostClaimOwner(actor), claimedAt, packageId, actor.tenantId, authorization.authorization_id),
    db
      .prepare(
        `INSERT INTO handoff_state_log (id, package_id, from_state, to_state, actor, reason, occurred_at)
      SELECT ?, ?, 'APPROVED', 'EXECUTING', ?, 'host claimed package for execution', ? WHERE changes() = 1`
      )
      .bind(crypto.randomUUID(), packageId, hostClaimOwner(actor), claimedAt),
  ]);
  if (result[0]?.meta?.changes !== 1 || result[1]?.meta?.changes !== 1)
    return { ok: false, status: 409, error: "handoff_claim_conflict" };
  return { ok: true, claimedAt, authorizationId: authorization.authorization_id };
}

/**
 * A bearer from the same host is insufficient: the claimant principal owns the
 * result, and only through the execution authorization it consumed.
 */
export async function ownedHostClaim(
  db: D1Database,
  actor: HostClaimActor,
  pkg: { package_id: string; adapter_target?: string }
): Promise<{ occurred_at: string; authorization_id?: string } | null> {
  if (
    !actor.hostAdapter ||
    pkg.adapter_target !== `host:${actor.hostAdapter}` ||
    !(await activeHostExecutor(db, actor))
  )
    return null;
  const row = await db
    .prepare(
      `SELECT l.actor, l.occurred_at, a.authorization_id FROM handoff_state_log l
    JOIN handoff_packages p ON p.package_id = l.package_id
    JOIN handoff_authorizations a ON a.package_id = l.package_id AND a.tenant_id = p.tenant_id
    WHERE l.package_id = ? AND p.tenant_id = ? AND p.adapter_target = ? AND l.to_state = 'EXECUTING'
      AND a.authorization_id IS NOT NULL AND a.claimed_by = l.actor
    ORDER BY l.occurred_at DESC, l.id DESC LIMIT 1`
    )
    .bind(pkg.package_id, actor.tenantId, `host:${actor.hostAdapter}`)
    .first<{ actor: string; occurred_at: string; authorization_id?: string }>();
  if (!row || row.actor !== hostClaimOwner(actor) || !Number.isFinite(Date.parse(row.occurred_at)))
    return null;
  return { occurred_at: row.occurred_at, authorization_id: row.authorization_id };
}
