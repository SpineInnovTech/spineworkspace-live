import { describe, expect, it } from "vitest";
import { revocationEvidenceViolation, type ConnectionRevocationEvidence } from "./connection-revocation";

function evidence(provider: Partial<ConnectionRevocationEvidence["provider"]> = {}, broker: Partial<ConnectionRevocationEvidence["broker"]> = {}): ConnectionRevocationEvidence {
  return {
    contract: "connection-revocation-evidence",
    contractVersion: 1,
    connectionId: "managed_intent:intent-1",
    correlationId: "revoke-ref",
    spine: { executionAuthorization: "disabled", intentVersion: 4, changedAt: "2026-11-23T06:00:00.000Z" },
    broker: { name: "composio", accountState: "disconnected", accountsRevoked: 2, verifiedBy: "readback", verifiedAt: "2026-11-23T05:59:59.000Z", ...broker },
    provider: { state: "requested", jobsRequested: 2, jobsConfirmed: 0, source: "composio_revoke_job", verifiedAt: null, ...provider },
    verification: { source: "gateway_revoke", at: "2026-11-23T06:00:00.000Z" },
  };
}

describe("connection-revocation-evidence v1 invariants", () => {
  it("accepts what spineworkspace-live#840 can prove today: disconnected by readback, provider revocation requested", () => {
    expect(revocationEvidenceViolation(evidence())).toBeNull();
  });
  it("accepts verified, partial, unsupported and unconfirmed only with their evidence", () => {
    expect(revocationEvidenceViolation(evidence({ state: "verified", jobsConfirmed: 2, verifiedAt: "2026-11-23T06:10:00.000Z" }))).toBeNull();
    expect(revocationEvidenceViolation(evidence({ state: "partial", jobsConfirmed: 1 }))).toBeNull();
    expect(revocationEvidenceViolation(evidence({ state: "unsupported", jobsRequested: 0, source: "none" }))).toBeNull();
    expect(revocationEvidenceViolation(evidence({ state: "unconfirmed", jobsRequested: 0 }))).toBeNull();
  });
  it.each([
    [evidence({}, { verifiedBy: "none" }), "disconnection_without_readback"],
    [evidence({}, { verifiedAt: null }), "readback_without_time"],
    [evidence({ jobsConfirmed: 3 }), "more_jobs_confirmed_than_requested"],
    [evidence({ jobsRequested: 0 }), "requested_without_job"],
    [evidence({ state: "partial", jobsConfirmed: 2 }), "partial_without_some_confirmed"],
    [evidence({ state: "verified", jobsConfirmed: 2 }), "verified_without_source"],
    [evidence({ state: "verified", jobsConfirmed: 1, verifiedAt: "2026-11-23T06:10:00.000Z" }), "verified_with_unconfirmed_jobs"],
  ] as const)("rejects evidence that claims more than it proves (%#: %s)", (value, rule) => {
    expect(revocationEvidenceViolation(value)).toBe(rule);
  });
});
