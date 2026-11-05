import { describe, expect, it } from "vitest";
import { acceptInvitation } from "./invitations";
import { createDb, createState } from "./test-harness";

const TENANT_A = "tenant-a";
const TOKEN = "invitation-token-1";

function invitedRow(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: "mem-invited-1",
    tenant_id: TENANT_A,
    principal_id: "placeholder-uuid",
    email: "invitee@example.com",
    role: "member",
    status: "invited",
    metadata: JSON.stringify({
      invitation_token: TOKEN,
      invitation_expires_at: new Date(Date.now() + 86_400_000).toISOString(),
    }),
    ...overrides,
  };
}

function accept(
  state: ReturnType<typeof createState>,
  overrides: Partial<Parameters<typeof acceptInvitation>[0]> = {}
) {
  return acceptInvitation({
    db: createDb(state) as never,
    token: TOKEN,
    principalId: "user-verified",
    verifiedEmail: "invitee@example.com",
    policyVersion: "membership.v1",
    correlationId: "corr-1",
    ...overrides,
  });
}

describe("acceptInvitation", () => {
  it("binds the verified principal to the invited membership and audits it", async () => {
    const state = createState({ invited: [invitedRow()] });

    const result = await accept(state);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.membership.principalId).toBe("user-verified");
    expect(result.membership.tenantId).toBe(TENANT_A);
    expect(result.membership.status).toBe("active");
    expect(result.auditId).toMatch(/^aud_/);

    // The placeholder principal id is replaced by the verified one.
    expect(state.updates).toHaveLength(1);
    expect(state.updates[0].args[0]).toBe("user-verified");
    expect(state.updates[0].sql).toContain("status = 'active'");

    // The invitation token is cleared so the link cannot be replayed.
    const writtenMeta = JSON.parse(String(state.updates[0].args[2])) as Record<string, unknown>;
    expect(writtenMeta.invitation_token).toBeUndefined();
    expect(writtenMeta.invitation_expires_at).toBeUndefined();

    expect(state.audit).toHaveLength(1);
    expect(state.audit[0][4]).toBe("invitation.accepted");
    expect(state.audit[0][6]).toBe("allowed");
  });

  it("denies a verified identity whose email does not match the invitation", async () => {
    const state = createState({ invited: [invitedRow()] });

    const result = await accept(state, { verifiedEmail: "someone-else@example.com" });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("invitation_email_mismatch");
    expect(result.status).toBe(403);

    // Nothing was activated, and the denial is auditable.
    expect(state.updates).toHaveLength(0);
    expect(state.audit).toHaveLength(1);
    expect(state.audit[0][4]).toBe("invitation.rejected");
    expect(state.audit[0][6]).toBe("denied");
  });

  it("matches the invited address case-insensitively", async () => {
    const state = createState({ invited: [invitedRow({ email: "Invitee@Example.com" })] });

    const result = await accept(state, { verifiedEmail: "invitee@example.com" });

    expect(result.ok).toBe(true);
  });

  it("rejects an expired invitation", async () => {
    const state = createState({
      invited: [
        invitedRow({
          metadata: JSON.stringify({
            invitation_token: TOKEN,
            invitation_expires_at: new Date(Date.now() - 60_000).toISOString(),
          }),
        }),
      ],
    });

    const result = await accept(state);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("invitation_expired");
    expect(result.status).toBe(410);
    expect(state.updates).toHaveLength(0);
  });

  it("rejects an unknown token", async () => {
    const state = createState({ invited: [invitedRow()] });

    const result = await accept(state, { token: "not-a-real-token" });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("invitation_not_found");
    expect(result.status).toBe(404);
  });

  it("refuses to accept without a verified email", async () => {
    const state = createState({ invited: [invitedRow()] });

    const result = await accept(state, { verifiedEmail: "   " });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("unauthenticated");
    expect(result.status).toBe(401);
    expect(state.updates).toHaveLength(0);
  });

  it("ignores an already-accepted row because it is no longer invited", async () => {
    const state = createState({ invited: [] });

    const result = await accept(state);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("invitation_not_found");
  });
});
