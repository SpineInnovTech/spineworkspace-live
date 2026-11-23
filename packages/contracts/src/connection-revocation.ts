/**
 * connection-revocation-evidence v1: what the Gateway has confirmed about removing one
 * platform-managed connection, stage by stage. Proposed extension of the Composio revoke
 * answer (`POST /api/v1/managed-connection-intents/composio/:toolkit/revoke`) and of the
 * connection registry row (`SpineConnection.revocation`). Not served yet; consumers must
 * treat its absence as "not reported", never as confirmation.
 *
 * Three stages are kept apart because different systems confirm them:
 *  1. `spine`: Spine execution authorization (the managed intent's `enabled`),
 *  2. `broker`: the Composio connected account (Connector delete, then readback),
 *  3. `provider`: the upstream credential (Composio background revoke jobs, or a provider readback).
 * A registry `status`/`verification` speaks for stage 1 only.
 *
 * Counts only: Composio account ids and revoke job ids never leave the Gateway in this contract.
 */
export const CONNECTION_REVOCATION_EVIDENCE_CONTRACT = "connection-revocation-evidence";
export const CONNECTION_REVOCATION_EVIDENCE_VERSION = 1;

/**
 * Upstream provider revocation. Only `verified` is confirmation.
 * - `requested`: at least one revoke job was started; no outcome is known (`jobsRequested > 0`).
 * - `partial`: some, not all, jobs confirmed (`0 < jobsConfirmed < jobsRequested`).
 * - `verified`: every job confirmed, or a provider readback; `verifiedAt` and `source` required.
 * - `unsupported`: the provider offers no revocation through the broker.
 * - `unconfirmed`: revocation could not be requested or confirmed (including no account to delete).
 */
export type ProviderRevocationState = "requested" | "verified" | "partial" | "unsupported" | "unconfirmed";

/** The broker's connected-account state; `disconnected` requires a readback. */
export type BrokerAccountState = "connected" | "disconnected" | "unconfirmed";

export interface ConnectionRevocationEvidence {
  readonly contract: typeof CONNECTION_REVOCATION_EVIDENCE_CONTRACT;
  readonly contractVersion: typeof CONNECTION_REVOCATION_EVIDENCE_VERSION;
  /** Registry identity, e.g. `managed_intent:<intent id>`. */
  readonly connectionId: string;
  /** Correlation id of the revocation operation (not of a later read that returns this record). */
  readonly correlationId: string;
  readonly spine: {
    readonly executionAuthorization: "enabled" | "disabled";
    /** The intent version this evidence describes (the retired version after a revoke). */
    readonly intentVersion: number;
    readonly changedAt: string;
  };
  readonly broker: {
    readonly name: "composio";
    readonly accountState: BrokerAccountState;
    readonly accountsRevoked: number;
    readonly verifiedBy: "readback" | "none";
    readonly verifiedAt: string | null;
  };
  readonly provider: {
    readonly state: ProviderRevocationState;
    readonly jobsRequested: number;
    readonly jobsConfirmed: number;
    readonly source: "composio_revoke_job" | "provider_readback" | "none";
    readonly verifiedAt: string | null;
  };
  readonly verification: {
    /** `gateway_revoke`: on the revoke answer; `gateway_revocation_record`: read back from D1. */
    readonly source: "gateway_revoke" | "gateway_revocation_record";
    readonly at: string;
  };
}

/** Invariants a producer must hold and a consumer must check; returns the violated rule or null. */
export function revocationEvidenceViolation(evidence: ConnectionRevocationEvidence): string | null {
  const { broker, provider } = evidence;
  if (broker.accountState === "disconnected" && broker.verifiedBy !== "readback") return "disconnection_without_readback";
  if (broker.verifiedBy === "readback" && !broker.verifiedAt) return "readback_without_time";
  if (provider.jobsConfirmed > provider.jobsRequested) return "more_jobs_confirmed_than_requested";
  if (provider.state === "requested" && provider.jobsRequested === 0) return "requested_without_job";
  if (provider.state === "partial" && !(provider.jobsConfirmed > 0 && provider.jobsConfirmed < provider.jobsRequested))
    return "partial_without_some_confirmed";
  if (provider.state === "verified" && (!provider.verifiedAt || provider.source === "none")) return "verified_without_source";
  if (provider.state === "verified" && provider.jobsConfirmed !== provider.jobsRequested) return "verified_with_unconfirmed_jobs";
  return null;
}
