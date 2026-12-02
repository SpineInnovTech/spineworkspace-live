// A membership row ID is a legacy identity only while principal_id is unset.
// Relinking that row must not keep authorizing its former identity.
const PRINCIPAL_MATCH = "(principal_id = ? OR (id = ? AND COALESCE(principal_id, '') = ''))";

type MembershipRow = { user_id: string; tenant_id: string; role: string | null };
type MembershipDb = Pick<D1Database, "prepare">;

/** Access proves identity; D1 grants a tenant. Headers only select membership. */
export async function resolveAccessMembership(
  db: MembershipDb | undefined,
  identity: { subject: string; email?: string; requestedTenant?: string | null }
): Promise<{ user_id: string; tenant_id: string; role: string } | null> {
  if (!db || !identity.subject.trim()) return null;
  try {
    const byPrincipal = await db.prepare(
      `SELECT COALESCE(NULLIF(principal_id, ''), id) AS user_id, tenant_id, role FROM tenant_users
       WHERE ${PRINCIPAL_MATCH} AND status = 'active'`
    ).bind(identity.subject, identity.subject).all<MembershipRow>();
    let rows = byPrincipal.results ?? [];

    // Access and One Access can use different subjects for the same verified
    // email. Reuse stored membership; never create/link a new identity here.
    if (!rows.length && identity.email?.trim()) {
      // An existing but inactive principal must not recover access via email.
      const existing = await db.prepare(
        `SELECT 1 AS present FROM tenant_users WHERE ${PRINCIPAL_MATCH} LIMIT 1`
      ).bind(identity.subject, identity.subject).first();
      if (existing) return null;
      const byEmail = await db.prepare(
        `SELECT COALESCE(NULLIF(principal_id, ''), id) AS user_id, tenant_id, role FROM tenant_users
         WHERE lower(trim(email)) = ? AND status = 'active'`
      ).bind(identity.email.trim().toLowerCase()).all<MembershipRow>();
      rows = byEmail.results ?? [];
    }

    if (!rows.length || rows.some(row => !row.user_id || !row.tenant_id)) return null;
    // A shared/reused email must not silently select a different principal.
    if (new Set(rows.map(row => row.user_id)).size !== 1) return null;
    const requested = identity.requestedTenant?.trim();
    const selected = requested ? rows.filter(row => row.tenant_id === requested) : rows;
    if (selected.length !== 1) return null;
    const row = selected[0];
    return { user_id: row.user_id, tenant_id: row.tenant_id, role: row.role || "Viewer" };
  } catch {
    return null;
  }
}

/**
 * True only when no membership row of any status exists for this person: a new person who has
 * never onboarded. A revoked, ambiguous (several workspaces) or shared-email person has a record,
 * and onboarding would not resolve that, so only a new person is sent to web onboarding.
 * A missing store or a failed read counts as having a record (fail closed).
 */
export async function hasNoMembershipRecord(
  db: MembershipDb | undefined,
  identity: { subject: string; email?: string }
): Promise<boolean> {
  if (!db || !identity.subject.trim()) return false;
  try {
    const byPrincipal = await db.prepare(
      `SELECT 1 AS present FROM tenant_users WHERE ${PRINCIPAL_MATCH} LIMIT 1`
    ).bind(identity.subject, identity.subject).all();
    if ((byPrincipal.results ?? []).length) return false;
    const email = identity.email?.trim().toLowerCase();
    if (email) {
      const byEmail = await db.prepare(
        `SELECT 1 AS present FROM tenant_users WHERE lower(trim(email)) = ? LIMIT 1`
      ).bind(email).all();
      if ((byEmail.results ?? []).length) return false;
    }
    return true;
  } catch {
    return false;
  }
}
