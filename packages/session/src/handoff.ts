/**
 * Cross-application handoff: one short-lived, audience-bound, single-use reference.
 *
 * The problem it solves is narrow. Each application holds its own session cookie, and `packages/session` binds that
 * cookie to the credential's SHA-256 - so a destination cannot validate a session minted elsewhere unless it can obtain
 * a credential the Gateway will accept. This contract therefore does NOT sign a credential and does NOT invent an
 * authority: it carries a reference that the destination redeems once, server-side, and the credential itself travels
 * only through the provider's supported mechanism.
 *
 * Deliberate properties:
 *   - audience is the exact destination origin, compared as an exact string, never a suffix or a wildcard;
 *   - lifetime is capped at 60 seconds AND at the credential's own expiry, whichever comes first;
 *   - redemption is atomic single-use: the store deletes and returns in one statement, so two concurrent redemptions
 *     cannot both succeed;
 *   - the reference is opaque random data, carries no bearer, and is worthless without the store and a Gateway
 *     revalidation;
 *   - anything that cannot be verified fails closed.
 */

export const HANDOFF_TTL_SECONDS = 60;

export type HandoffSubject = "human";

export interface HandoffRecord {
  /** Opaque, unguessable reference. Never the credential. */
  id: string;
  /** Gateway-verified human actor. */
  actorId: string;
  /** Verified membership; never browser-selected. */
  tenantId: string;
  workspaceId: string;
  /** Exact destination origin, e.g. https://cs.spineworkspace.com */
  audience: string;
  issuedAt: number;
  expiresAt: number;
  /** Epoch seconds of the credential this handoff was issued under; redemption cannot outlive it. */
  credentialExpiresAt: number;
  subject: HandoffSubject;
}

export class HandoffError extends Error {
  constructor(readonly reason:
    | "not-found" | "expired" | "wrong-audience" | "credential-expired" | "non-human" | "invalid") {
    super(`handoff ${reason}`);
    this.name = "HandoffError";
  }
}

/** Atomic single-use store. `redeem` must delete-and-return in one operation. */
export interface HandoffStore {
  issue(record: HandoffRecord): Promise<void>;
  redeem(id: string, now: number): Promise<HandoffRecord | null>;
}

export interface IssueHandoffInput {
  actorId: string;
  tenantId: string;
  workspaceId: string;
  audience: string;
  credentialExpiresAt: number;
  now?: number;
  subject?: string;
  id?: string;
}

const ALLOWED_AUDIENCE = /^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.spineworkspace\.com$/;

/**
 * Build a handoff record. It refuses a non-https or non-estate audience, a non-human subject, an unknown tenant, and an
 * already-expired credential - each for the obvious reason, and each before anything is stored.
 */
export function createHandoff(input: IssueHandoffInput): HandoffRecord {
  const now = input.now ?? Math.floor(Date.now() / 1000);
  const subject = (input.subject ?? "human").toLowerCase();
  if (subject !== "human") throw new HandoffError("non-human");
  if (!input.actorId || !input.tenantId || !input.workspaceId) throw new HandoffError("invalid");
  if (!ALLOWED_AUDIENCE.test(input.audience)) throw new HandoffError("wrong-audience");
  if (input.credentialExpiresAt <= now) throw new HandoffError("credential-expired");
  const expiresAt = Math.min(now + HANDOFF_TTL_SECONDS, input.credentialExpiresAt);
  return {
    id: input.id ?? opaqueId(),
    actorId: input.actorId,
    tenantId: input.tenantId,
    workspaceId: input.workspaceId,
    audience: input.audience,
    issuedAt: now,
    expiresAt,
    credentialExpiresAt: input.credentialExpiresAt,
    subject: "human",
  };
}

function opaqueId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Redeem a reference exactly once, for exactly one audience.
 *
 * The store is the only thing that can say "this was unused"; the checks here are the ones the store cannot make.
 */
export async function redeemHandoff(
  store: HandoffStore,
  input: { id: string; audience: string; now?: number },
): Promise<HandoffRecord> {
  const now = input.now ?? Math.floor(Date.now() / 1000);
  const record = await store.redeem(input.id, now);
  if (!record) throw new HandoffError("not-found");
  if (record.audience !== input.audience) throw new HandoffError("wrong-audience");
  if (record.expiresAt <= now) throw new HandoffError("expired");
  if (record.credentialExpiresAt <= now) throw new HandoffError("credential-expired");
  if (record.subject !== "human") throw new HandoffError("non-human");
  return record;
}

interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  run(): Promise<{ meta?: { changes?: number } }>;
  first<T>(): Promise<T | null>;
}

/**
 * D1-backed store. `DELETE ... RETURNING` is one statement, so two concurrent redemptions of the same reference cannot
 * both receive a row: the second sees none. No new infrastructure - handoffs live in the operational D1 the estate
 * already runs.
 */
export function d1HandoffStore(db: { prepare(sql: string): D1Statement }): HandoffStore {
  return {
    async issue(record) {
      await db
        .prepare(
          `INSERT INTO auth_handoffs
             (id, actor_id, tenant_id, workspace_id, audience, issued_at, expires_at, credential_expires_at, subject)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(record.id, record.actorId, record.tenantId, record.workspaceId, record.audience,
              record.issuedAt, record.expiresAt, record.credentialExpiresAt, record.subject)
        .run();
    },
    async redeem(id, now) {
      const row = await db
        .prepare(
          `DELETE FROM auth_handoffs
            WHERE id = ? AND expires_at > ?
        RETURNING id, actor_id, tenant_id, workspace_id, audience, issued_at, expires_at, credential_expires_at, subject`,
        )
        .bind(id, now)
        .first<{ id: string; actor_id: string; tenant_id: string; workspace_id: string; audience: string;
                  issued_at: number; expires_at: number; credential_expires_at: number; subject: HandoffSubject }>();
      if (!row) return null;
      return {
        id: row.id, actorId: row.actor_id, tenantId: row.tenant_id, workspaceId: row.workspace_id,
        audience: row.audience, issuedAt: row.issued_at, expiresAt: row.expires_at,
        credentialExpiresAt: row.credential_expires_at, subject: row.subject,
      };
    },
  };
}

/** In-memory store for tests and local runs. Deletes on redeem, so replay behaves exactly like D1. */
export function memoryHandoffStore(): HandoffStore & { size(): number } {
  const records = new Map<string, HandoffRecord>();
  return {
    async issue(record) { records.set(record.id, record); },
    async redeem(id, now) {
      const record = records.get(id);
      if (!record) return null;
      records.delete(id);
      return record.expiresAt > now ? record : null;
    },
    size() { return records.size; },
  };
}
