import {
  resolveConnectionState,
  type ConnectionLifecycle,
  type ConnectionStateResolution,
  type ReadinessDimension,
  type ReadinessState,
} from "@spineworkspace/contracts";

import type { ConsoleConnection } from "./connection-registry";

/**
 * Console wording for `connection-state-resolver` v1. Tones follow the design system:
 * success = verified or healthy, warning = pending or needs review, danger = blocked or failed,
 * info = in progress, neutral = not started or not evaluated.
 */
export type StateTone = "success" | "warning" | "danger" | "info" | "neutral";

export const LIFECYCLE: Record<ConnectionLifecycle, { label: string; tone: StateTone }> = {
  not_connected: { label: "Not connected", tone: "neutral" },
  awaiting_authorization: { label: "Awaiting authorization", tone: "warning" },
  verifying: { label: "Verifying", tone: "info" },
  unverified: { label: "Unverified", tone: "neutral" },
  connected: { label: "Connected", tone: "success" },
  syncing: { label: "Syncing", tone: "info" },
  active: { label: "Active", tone: "success" },
  degraded: { label: "Degraded", tone: "warning" },
  reauthorization_required: { label: "Reauthorization required", tone: "danger" },
  disconnected: { label: "Disconnected", tone: "neutral" },
};

export const READINESS_STATE: Record<ReadinessState, { label: string; tone: StateTone }> = {
  unknown: { label: "Not reported", tone: "neutral" },
  not_applicable: { label: "Not applicable", tone: "neutral" },
  pending: { label: "Pending", tone: "warning" },
  running: { label: "Running", tone: "info" },
  verified: { label: "Verified", tone: "success" },
  partial: { label: "Partial", tone: "warning" },
  blocked: { label: "Blocked", tone: "danger" },
  failed: { label: "Failed", tone: "danger" },
  stale: { label: "Stale", tone: "warning" },
  revoked: { label: "Revoked", tone: "neutral" },
};

export const DIMENSION_LABEL: Record<ReadinessDimension, string> = {
  connection: "Connection",
  discovery: "Discovery",
  authorization: "Authorization",
  execution: "Execution",
  ingestion: "Ingestion",
  persistence: "Persistence",
  continuity: "Continuity",
  verification: "Verification",
};

const REASON: Record<string, string> = {
  no_connection: "No connection yet",
  authorization_intent_pending: "Waiting for the provider to authorize",
  authorization_intent_expired: "The authorization request expired",
  authorization_expired: "Authorization has expired",
  probe_running: "Connectivity check running",
  registry_readback: "Confirmed by the registry's readback",
  registry_degraded: "The registry reports a failure",
  registry_revoked: "Revoked",
  registry_disabled: "Disabled in Spine",
  verified_only_at_use: "Checked only when it is used",
  no_runtime_evidence: "No runtime evidence yet",
  evidence_stale: "Latest evidence is out of date",
  evidence_expired: "Evidence has expired",
  sync_running: "First sync running",
  activation_profile_satisfied: "Activation requirements met",
  connection_disconnected: "Connection is disconnected",
  not_reported: "Not reported",
};

/** Plain wording for a resolver reason code; an unknown code is shown as given. */
export function reasonText(code: string): string {
  return REASON[code] ?? code;
}

/**
 * Resolve one Console row. Only evidence the registry actually returns is passed, and today it
 * returns none beyond the row itself, so readiness beyond the connection shows as not reported.
 * The result is presentation only (`authoritative: false`): it never grants anything.
 */
export function resolveConsoleConnection(connection: ConsoleConnection, now: string): ConnectionStateResolution {
  return resolveConnectionState({ connection, evidence: {}, now });
}
