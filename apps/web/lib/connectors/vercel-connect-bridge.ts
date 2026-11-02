import {
  ConnectorInstallationRequiredError,
  NoValidTokenError,
  UserAuthorizationRequiredError,
  getToken,
  type ConnectTokenSubject,
} from "@vercel/connect";
import { PROVIDER_KEY_PATTERN, type HostReportConnector } from "@spineworkspace/types";

type ConnectUserTokenSubject = Extract<ConnectTokenSubject, { type: "user" }>;

/**
 * Vercel Connect → Spine connection projection.
 *
 * Vercel Connect owns these connections and their tokens. Spine only learns
 * that a connection exists and whether this user has authorized it, then
 * reports that through the same host-report path Composio/Pipedream use.
 * Tokens obtained while probing are discarded immediately — never returned,
 * logged, or persisted.
 */

export const VERCEL_CONNECT_HOST = "vercel";
export const VERCEL_CONNECT_ISSUER = "spineworkspace";

// Connect UIDs are `service/name` (e.g. `linear/spine-support-desk`).
const CONNECTOR_UID_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}(?:\/[a-zA-Z0-9][a-zA-Z0-9._-]{0,63})?$/;

/**
 * Project-level connectors every Spine user can authorize with their own
 * account. Each grant is keyed by the user's tenant-qualified subject, so one
 * connector serves all users without sharing credentials.
 */
export const DEFAULT_CONNECTOR_BINDINGS: readonly VercelConnectBinding[] = [
  { uid: "linear/spine-support-desk", provider: "linear" },
];

export interface VercelConnectBinding {
  uid: string;
  provider: string;
}

export type VercelConnectStatus =
  | "connected"
  | "authorization_required"
  | "expired"
  | "pending"
  | "error";

export interface VercelConnectProbe extends VercelConnectBinding {
  status: VercelConnectStatus;
}

/**
 * Parses `VERCEL_CONNECT_CONNECTORS` — comma-separated `uid=provider` pairs,
 * e.g. `spine-support-desk=linear,spine-crm=pipedrive`. Malformed entries are
 * dropped rather than guessed.
 */
export function parseConnectorBindings(raw: string | undefined): VercelConnectBinding[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const bindings: VercelConnectBinding[] = [];
  for (const part of raw.split(",")) {
    const [uid, provider] = part.split("=").map((s) => s?.trim() ?? "");
    const normalizedProvider = provider.toLowerCase();
    if (!CONNECTOR_UID_PATTERN.test(uid) || !PROVIDER_KEY_PATTERN.test(normalizedProvider)) continue;
    if (seen.has(uid)) continue;
    seen.add(uid);
    bindings.push({ uid, provider: normalizedProvider });
  }
  return bindings;
}

/** Built-in catalog plus any extra `VERCEL_CONNECT_CONNECTORS` entries; env entries win on duplicate UIDs. */
export function mergeConnectorBindings(
  defaults: readonly VercelConnectBinding[],
  extra: VercelConnectBinding[]
): VercelConnectBinding[] {
  const byUid = new Map<string, VercelConnectBinding>();
  for (const binding of [...defaults, ...extra]) byUid.set(binding.uid, binding);
  return [...byUid.values()];
}

export function configuredConnectorBindings(): VercelConnectBinding[] {
  return mergeConnectorBindings(
    DEFAULT_CONNECTOR_BINDINGS,
    parseConnectorBindings(process.env.VERCEL_CONNECT_CONNECTORS)
  );
}

/** Tenant-qualified so one Spine user id can never resolve another tenant's grant. */
export function connectSubjectFor(principal: { tenantId: string; userId: string }): ConnectUserTokenSubject {
  return { type: "user", id: `${principal.tenantId}/${principal.userId}`, issuer: VERCEL_CONNECT_ISSUER };
}

export function classifyConnectError(error: unknown): VercelConnectStatus {
  if (error instanceof UserAuthorizationRequiredError) return "authorization_required";
  if (error instanceof NoValidTokenError) return "expired";
  if (error instanceof ConnectorInstallationRequiredError) return "pending";
  return "error";
}

export async function probeBinding(
  binding: VercelConnectBinding,
  subject: ConnectUserTokenSubject,
  scopes?: string[]
): Promise<VercelConnectProbe> {
  try {
    await getToken(binding.uid, scopes ? { subject, scopes } : { subject });
    return { ...binding, status: "connected" };
  } catch (error) {
    return { ...binding, status: classifyConnectError(error) };
  }
}

export function toHostReportConnector(probe: VercelConnectProbe, now: string): HostReportConnector {
  return {
    provider: probe.provider,
    status: probe.status,
    connection_ref: `vercel-connect:${probe.uid}`,
    last_seen_at: now,
  };
}
