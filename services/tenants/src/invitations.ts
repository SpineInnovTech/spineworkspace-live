/**
 * Invitation acceptance.
 *
 * The invitation token identifies the invitation; it is not authority. The
 * accepting identity must already be verified, and its verified email must
 * match the invited address. Accepting rebinds the membership row's
 * `principal_id` to the verified principal — an invited row starts with a
 * placeholder id — and writes an audit row for both the allowed and the
 * denied outcome.
 *
 * Kept separate from the HTTP route so the decision can be exercised directly
 * against an isolated fixture without a live identity provider.
 */

import type { InvitationAcceptResult } from "@spineworkspace/types";
import { writeMembershipAudit } from "./authority";

export interface AcceptInvitationInput {
  db: D1Database;
  token: string;
  name?: string;
  /** Verified principal from the session credential. */
  principalId: string;
  /** Verified email from the session credential. */
  verifiedEmail: string;
  policyVersion: string;
  correlationId?: string | null;
}

export async function acceptInvitation(
  input: AcceptInvitationInput
): Promise<InvitationAcceptResult> {
  const verifiedEmail = input.verifiedEmail.trim().toLowerCase();
  if (!verifiedEmail) {
    return {
      ok: false,
      code: "unauthenticated",
      status: 401,
      message: "A verified email is required to accept an invitation",
    };
  }

  // D1 has no JSON operators, so invited rows are scanned and the token is
  // matched in the application layer.
  const { results } = await input.db
    .prepare(
      `SELECT id, tenant_id, principal_id, email, role, status, metadata
         FROM tenant_users WHERE status = 'invited'`
    )
    .all<Record<string, string | null>>();

  const row = (results ?? []).find((candidate) => {
    if (!candidate.metadata) return false;
    try {
      const meta = JSON.parse(candidate.metadata) as { invitation_token?: unknown };
      return meta.invitation_token === input.token;
    } catch {
      return false;
    }
  });

  if (!row) {
    return {
      ok: false,
      code: "invitation_not_found",
      status: 404,
      message: "No invitation matches this token",
    };
  }

  const meta = row.metadata ? (JSON.parse(row.metadata) as Record<string, unknown>) : {};
  const expiresAt =
    typeof meta.invitation_expires_at === "string" ? new Date(meta.invitation_expires_at) : null;
  if (!expiresAt || Number.isNaN(expiresAt.getTime()) || expiresAt < new Date()) {
    return {
      ok: false,
      code: "invitation_expired",
      status: 410,
      message: "This invitation has expired",
    };
  }

  const invitedEmail = (row.email ?? "").trim().toLowerCase();
  if (!invitedEmail || invitedEmail !== verifiedEmail) {
    await writeMembershipAudit(input.db, {
      tenantId: row.tenant_id ?? "",
      principalId: input.principalId,
      actorId: input.principalId,
      action: "invitation.rejected",
      subjectId: row.id,
      decision: "denied",
      reason: "invitation_email_mismatch",
      policyVersion: input.policyVersion,
      correlationId: input.correlationId ?? null,
      evidence: { invitedEmail, verifiedEmail },
    });
    return {
      ok: false,
      code: "invitation_email_mismatch",
      status: 403,
      message: "The verified identity does not match the invited address",
    };
  }

  const updatedMeta = { ...meta };
  delete updatedMeta.invitation_token;
  delete updatedMeta.invitation_expires_at;
  const now = new Date().toISOString();
  const displayName = input.name?.trim() || null;

  await input.db
    .prepare(
      `UPDATE tenant_users
          SET status = 'active', principal_id = ?, name = COALESCE(?, name), metadata = ?, updated_at = ?
        WHERE id = ? AND status = 'invited'`
    )
    .bind(input.principalId, displayName, JSON.stringify(updatedMeta), now, row.id)
    .run();

  const auditId = await writeMembershipAudit(input.db, {
    tenantId: row.tenant_id ?? "",
    principalId: input.principalId,
    actorId: input.principalId,
    action: "invitation.accepted",
    subjectId: row.id,
    decision: "allowed",
    reason: null,
    policyVersion: input.policyVersion,
    correlationId: input.correlationId ?? null,
    evidence: { invitedEmail, role: row.role ?? "member" },
  });

  return {
    ok: true,
    membership: {
      id: row.id ?? "",
      tenantId: row.tenant_id ?? "",
      principalId: input.principalId,
      email: invitedEmail,
      role: row.role ?? "member",
      status: "active",
    },
    auditId,
  };
}
