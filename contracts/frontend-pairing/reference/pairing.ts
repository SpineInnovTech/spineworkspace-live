/**
 * Frontend Beacon pairing — spineworkspace-frontend-pairing.v1
 *
 * Framework-free. Runs on the server only. Source contract:
 * SpineInnovTech/spineworkspace-live → contracts/frontend-pairing/
 *
 * Order: beacon → ack → one-auth → one-access → connection-manifest.
 * Discovery and ACK are public and grant nothing. Tenant, workspace and role
 * come only from the Gateway. The credential is never returned.
 */

export const PAIRING_PROFILE = "spineworkspace-frontend-pairing.v1";
export const MANIFEST_VERSION = "spineworkspace-frontend-connection-manifest.v1";
export const PLATFORM_CONTRACT_VERSION = "spineworkspace-platform-contract.v2";

export type PairingState =
  | "paired"
  | "platform_unavailable"
  | "incompatible"
  | "sign_in_required"
  | "identity_not_accepted"
  | "access_denied";

export type HandoffMode = "one-auth-session" | "gateway-validated-identity-handoff";
export type StepId = "beacon" | "ack" | "one-auth" | "one-access" | "connection-manifest";
export type StepStatus = "ok" | "failed" | "blocked" | "skipped";
export type SectionKey =
  | "gateway"
  | "capabilities"
  | "projections"
  | "twin"
  | "governance"
  | "work"
  | "continuity";

export interface OperationRef {
  operationId: string;
  method: string;
  path: string;
  required?: boolean;
}

export interface ManifestOperation {
  operationId: string;
  method: string;
  path: string;
  stability?: string;
  served: boolean;
}

export interface ManifestRead {
  operationId: string;
  status: "ok" | "denied" | "unavailable" | "not_requested";
  httpStatus: number | null;
  data?: unknown;
}

export interface ManifestSection {
  status: "available" | "partial" | "unavailable" | "blocked";
  operations: ManifestOperation[];
  reads?: ManifestRead[];
}

/** The frontend's spine-contract.lock.json, as `validate-frontend-pairing-contract.mjs --print-lock` prints it. */
export interface ContractLock {
  profile: string;
  profileVersion?: string;
  profileSha256: string;
  contractVersion: string;
  source?: string;
  sourceCommit?: string;
}

export interface ConnectionManifest {
  manifestVersion: typeof MANIFEST_VERSION;
  pairing: {
    profile: typeof PAIRING_PROFILE;
    state: PairingState;
    correlationId: string;
    at: string;
    composedBy: "frontend-server";
    steps: Array<{ id: StepId; status: StepStatus; httpStatus?: number | null; detail?: string }>;
  };
  frontend: { id: string; version?: string; host: string; tool: string; contractLock: ContractLock };
  platform: {
    gatewayOrigin: string;
    catalogVersion?: string;
    contractVersion: string;
    apiVersion: string;
    operationCount: number;
    audiences: string[];
    events?: string[];
    mcpTools?: string[];
    directServiceAccess?: string;
    missingRequiredOperations?: string[];
  } | null;
  identity: { authority: "one-auth"; handoff: HandoffMode } | null;
  access: {
    actorId: string;
    actorType: string;
    tenantId: string;
    workspaceId: string;
    roles: string[];
  } | null;
  sections: Record<"gateway" | "capabilities" | "projections" | "twin" | "governance", ManifestSection> &
    Partial<Record<"work" | "continuity", ManifestSection>>;
}

export interface PairingInput {
  gatewayOrigin: string;
  frontend: { id: string; version?: string; host: string; tool: string; contractLock: ContractLock };
  /** Server-held credential. Null when the user has not signed in with One Auth on this host. */
  credential: { value: string; handoff: HandoffMode } | null;
  /**
   * Organization the user chose at sign-in, already verified on this server and bound to
   * `credential` (for example Web's signed iw_tenant_selection cookie). Sent as x-tenant-id on
   * bearer calls only. A hint: the Gateway rechecks active membership on every request. Never pass
   * a browser header, URL value, local storage entry or token claim.
   */
  tenantPreference?: string | null;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

const ACTOR: OperationRef = {
  operationId: "session_actor",
  method: "GET",
  path: "/api/v1/workbench/actor",
  required: true,
};

/** Mirrors contracts/frontend-pairing/pairing-profile.v1.json, step 5. */
const SECTION_OPERATIONS: Record<Exclude<SectionKey, "gateway">, OperationRef[]> = {
  capabilities: [
    { operationId: "workspace_discovery", method: "GET", path: "/api/v1/workspace/discovery", required: true },
    { operationId: "workbench_connected_ecosystem", method: "GET", path: "/api/v1/workbench/connected-ecosystem" },
    { operationId: "workbench_mcp_pool", method: "GET", path: "/api/v1/workbench/mcp-pool" },
    { operationId: "capability_resolve", method: "POST", path: "/api/v1/workbench/capabilities/resolve" },
  ],
  projections: [
    { operationId: "projection_profile", method: "GET", path: "/api/v1/projections/profile", required: true },
    { operationId: "projection_compose", method: "GET", path: "/api/v1/projections/compose/{department}" },
    { operationId: "workspace_projection", method: "GET", path: "/api/v1/workspace/projection/{department}" },
    { operationId: "projection_entity360", method: "GET", path: "/api/v1/projections/entity360/{entityId}" },
  ],
  twin: [
    { operationId: "twin_ask", method: "POST", path: "/api/v1/cognitive/twin/ask" },
    { operationId: "twin_plan", method: "POST", path: "/api/v1/cognitive/twin/assign" },
    { operationId: "twin_signals", method: "POST", path: "/api/v1/cognitive/twin/signals" },
    { operationId: "twin_propose", method: "POST", path: "/api/v1/twin/propose" },
    { operationId: "twin_handoff", method: "POST", path: "/api/v1/twin/handoff" },
  ],
  governance: [
    { operationId: "capability_prepare", method: "POST", path: "/api/v1/workbench/capabilities/{capabilityId}/invoke" },
    { operationId: "capability_plans_pending", method: "GET", path: "/api/v1/workbench/capability-plans" },
    { operationId: "capability_approve", method: "POST", path: "/api/v1/workbench/capability-plans/{planId}/approve" },
    { operationId: "capability_cancel", method: "POST", path: "/api/v1/workbench/capability-plans/{planId}/cancel" },
    { operationId: "execution_prepare", method: "POST", path: "/api/v1/handoff/prepare" },
    { operationId: "execution_decide", method: "POST", path: "/api/v1/handoff/{packageId}/approve" },
    { operationId: "execution_state", method: "GET", path: "/api/v1/handoff/{packageId}/state" },
  ],
  work: [{ operationId: "work_list", method: "GET", path: "/api/v1/work" }],
  continuity: [{ operationId: "continuity_status", method: "GET", path: "/api/v1/continuity" }],
};

/** Parameterless GETs read into the manifest. */
const MANIFEST_READS: Partial<Record<Exclude<SectionKey, "gateway">, string[]>> = {
  capabilities: ["workspace_discovery", "workbench_connected_ecosystem", "workbench_mcp_pool"],
  projections: ["projection_profile"],
  work: ["work_list"],
  continuity: ["continuity_status"],
};

interface CatalogueOperation {
  operationId: string;
  method: string;
  path: string;
  audience?: string;
  stability?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

/** Read the first present One Auth session cookie. Server-side only. */
export function readOneAuthSession(
  cookieHeader: string | null | undefined,
  names: readonly string[] = ["iw_session"],
): string | null {
  if (!cookieHeader) return null;
  const jar = new Map<string, string>();
  for (const part of cookieHeader.split(";")) {
    const index = part.indexOf("=");
    if (index < 1) continue;
    const name = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (name && value && !jar.has(name)) jar.set(name, value);
  }
  for (const name of names) {
    const value = jar.get(name);
    if (value) return value;
  }
  return null;
}

function blockedSections(operations: Map<string, CatalogueOperation> | null): ConnectionManifest["sections"] {
  const section = (key: Exclude<SectionKey, "gateway">): ManifestSection => ({
    status: "blocked",
    operations: SECTION_OPERATIONS[key].map((ref) => describe(ref, operations)),
  });
  return {
    gateway: { status: operations ? "available" : "unavailable", operations: gatewayIndex(operations) },
    capabilities: section("capabilities"),
    projections: section("projections"),
    twin: section("twin"),
    governance: section("governance"),
  };
}

function describe(ref: OperationRef, operations: Map<string, CatalogueOperation> | null): ManifestOperation {
  const live = operations?.get(ref.operationId);
  const served = !!live && live.method === ref.method && live.path === ref.path;
  return {
    operationId: ref.operationId,
    method: ref.method,
    path: ref.path,
    ...(live?.stability ? { stability: live.stability } : {}),
    served,
  };
}

function gatewayIndex(operations: Map<string, CatalogueOperation> | null): ManifestOperation[] {
  if (!operations) return [];
  return [...operations.values()]
    .filter((op) => op.audience === "workbench" || op.audience === "public")
    .map((op) => ({
      operationId: op.operationId,
      method: op.method,
      path: op.path,
      ...(op.stability ? { stability: op.stability } : {}),
      served: true,
    }));
}

export async function runPairing(input: PairingInput): Promise<ConnectionManifest> {
  const doFetch = input.fetchImpl ?? fetch;
  const timeoutMs = input.timeoutMs ?? 10_000;
  const origin = input.gatewayOrigin.replace(/\/+$/, "");
  const correlationId = crypto.randomUUID();
  const steps: ConnectionManifest["pairing"]["steps"] = [];
  const preference = input.tenantPreference?.trim();
  const tenantPreference = preference && preference.length <= 200 ? preference : null;

  const call = async (path: string, bearer?: string): Promise<{ status: number; body: unknown } | null> => {
    try {
      const response = await doFetch(`${origin}${path}`, {
        method: "GET",
        headers: {
          accept: "application/json",
          "x-correlation-id": correlationId,
          ...(bearer ? { authorization: `Bearer ${bearer}` } : {}),
          // The organization preference travels only with the credential; discovery and ACK stay anonymous.
          ...(bearer && tenantPreference ? { "x-tenant-id": tenantPreference } : {}),
        },
        redirect: "error",
        signal: AbortSignal.timeout(timeoutMs),
      });
      const body: unknown = await response.json().catch(() => null);
      return { status: response.status, body };
    } catch {
      return null;
    }
  };

  const finish = (
    state: PairingState,
    platform: ConnectionManifest["platform"],
    sections: ConnectionManifest["sections"],
    identity: ConnectionManifest["identity"] = null,
    access: ConnectionManifest["access"] = null,
  ): ConnectionManifest => {
    const done = new Set(steps.map((step) => step.id));
    for (const id of ["beacon", "ack", "one-auth", "one-access", "connection-manifest"] as const) {
      if (!done.has(id)) steps.push({ id, status: "skipped", httpStatus: null });
    }
    return {
      manifestVersion: MANIFEST_VERSION,
      pairing: {
        profile: PAIRING_PROFILE,
        state,
        correlationId,
        at: new Date().toISOString(),
        composedBy: "frontend-server",
        steps,
      },
      frontend: input.frontend,
      platform,
      identity,
      access,
      sections,
    };
  };

  // 1. Beacon — public discovery. No credential is sent.
  const beacon = await call("/api/v1/platform");
  if (!beacon || beacon.status !== 200 || !isRecord(beacon.body)) {
    steps.push({
      id: "beacon",
      status: "failed",
      httpStatus: beacon?.status ?? null,
      detail: "The Platform did not answer discovery.",
    });
    return finish("platform_unavailable", null, blockedSections(null));
  }
  steps.push({ id: "beacon", status: "ok", httpStatus: 200 });
  const catalogue = beacon.body;
  const gateway = isRecord(catalogue.gateway) ? catalogue.gateway : {};

  // 2. ACK — the public operation catalogue. Grants nothing.
  const endpoints = await call("/api/v1/platform/endpoints");
  const listed =
    endpoints && endpoints.status === 200 && isRecord(endpoints.body) && Array.isArray(endpoints.body.operations)
      ? endpoints.body.operations
      : null;
  if (!listed) {
    steps.push({
      id: "ack",
      status: "failed",
      httpStatus: endpoints?.status ?? null,
      detail: "The Platform did not return its operation catalogue.",
    });
    return finish("platform_unavailable", null, blockedSections(null));
  }
  const operations = new Map<string, CatalogueOperation>();
  for (const op of listed) {
    if (isRecord(op) && typeof op.operationId === "string" && typeof op.method === "string" && typeof op.path === "string") {
      operations.set(op.operationId, {
        operationId: op.operationId,
        method: op.method,
        path: op.path,
        audience: typeof op.audience === "string" ? op.audience : undefined,
        stability: typeof op.stability === "string" ? op.stability : undefined,
      });
    }
  }
  const required = [ACTOR, ...Object.values(SECTION_OPERATIONS).flat().filter((ref) => ref.required)];
  const missing = required.filter((ref) => !describe(ref, operations).served).map((ref) => ref.operationId);
  const audiences = strings(catalogue.audiences);
  const contractVersion = typeof catalogue.contractVersion === "string" ? catalogue.contractVersion : "";
  const platform: NonNullable<ConnectionManifest["platform"]> = {
    gatewayOrigin: typeof gateway.origin === "string" ? gateway.origin : origin,
    ...(typeof catalogue.version === "string" ? { catalogVersion: catalogue.version } : {}),
    contractVersion,
    apiVersion: typeof catalogue.apiVersion === "string" ? catalogue.apiVersion : "",
    operationCount: typeof catalogue.operationCount === "number" ? catalogue.operationCount : operations.size,
    audiences,
    events: strings(catalogue.events),
    mcpTools: strings(catalogue.mcpTools),
    ...(typeof gateway.directServiceAccess === "string" ? { directServiceAccess: gateway.directServiceAccess } : {}),
    missingRequiredOperations: missing,
  };
  const lockMatches = input.frontend.contractLock.contractVersion === contractVersion;
  if (contractVersion !== PLATFORM_CONTRACT_VERSION || !lockMatches || !audiences.includes("workbench") || missing.length > 0) {
    steps.push({
      id: "ack",
      status: "failed",
      httpStatus: 200,
      detail:
        missing.length > 0
          ? `Required operations are not served: ${missing.join(", ")}.`
          : `Platform contract is ${contractVersion || "unknown"}; this frontend is built for ${PLATFORM_CONTRACT_VERSION}.`,
    });
    return finish("incompatible", platform, blockedSections(operations));
  }
  steps.push({ id: "ack", status: "ok", httpStatus: 200 });

  // 3. One Auth — a credential must already be held by this server.
  if (!input.credential?.value) {
    steps.push({
      id: "one-auth",
      status: "blocked",
      httpStatus: null,
      detail: "No One Auth session on this host.",
    });
    return finish("sign_in_required", platform, blockedSections(operations));
  }
  steps.push({ id: "one-auth", status: "ok", httpStatus: null, detail: input.credential.handoff });
  const bearer = input.credential.value;

  // 4. One Access — the Gateway decides who this is and what they may reach.
  const actor = await call(ACTOR.path, bearer);
  if (!actor || actor.status >= 500) {
    steps.push({
      id: "one-access",
      status: "failed",
      httpStatus: actor?.status ?? null,
      detail: "The Gateway could not resolve access.",
    });
    return finish("platform_unavailable", platform, blockedSections(operations));
  }
  if (actor.status === 401) {
    steps.push({
      id: "one-access",
      status: "failed",
      httpStatus: 401,
      detail: "The Gateway did not accept this identity.",
    });
    return finish("identity_not_accepted", platform, blockedSections(operations));
  }
  const body = isRecord(actor.body) ? actor.body : {};
  const actorId = typeof body.actor_id === "string" ? body.actor_id : "";
  const tenantId = typeof body.tenant_id === "string" ? body.tenant_id : "";
  const workspaceId = typeof body.workspace_id === "string" ? body.workspace_id : "";
  if (actor.status !== 200 || !actorId || !tenantId || !workspaceId) {
    const code = typeof body.code === "string" ? body.code : "";
    const reason = typeof body.error === "string" ? body.error : "Access was not granted.";
    steps.push({
      id: "one-access",
      status: "failed",
      httpStatus: actor.status,
      // Keep the Gateway's code (for example TENANT_SELECTION_REQUIRED) so the frontend can act on it.
      detail: code ? `${code}: ${reason}` : reason,
    });
    return finish("access_denied", platform, blockedSections(operations));
  }
  steps.push({ id: "one-access", status: "ok", httpStatus: 200 });
  const identity = { authority: "one-auth" as const, handoff: input.credential.handoff };
  const access = {
    actorId,
    actorType: typeof body.actor_type === "string" ? body.actor_type : "human",
    tenantId,
    workspaceId,
    roles: strings(body.roles),
  };

  // 5. Connection manifest — read what this actor is authorized to see.
  const readSection = async (key: Exclude<SectionKey, "gateway">): Promise<ManifestSection> => {
    const described = SECTION_OPERATIONS[key].map((ref) => describe(ref, operations));
    const readIds = MANIFEST_READS[key] ?? [];
    const reads = await Promise.all(
      readIds.map(async (operationId): Promise<ManifestRead> => {
        const op = described.find((item) => item.operationId === operationId);
        if (!op?.served) return { operationId, status: "not_requested", httpStatus: null };
        const result = await call(op.path, bearer);
        if (!result) return { operationId, status: "unavailable", httpStatus: null };
        if (result.status === 200) return { operationId, status: "ok", httpStatus: 200, data: result.body };
        if (result.status === 401 || result.status === 403) {
          return { operationId, status: "denied", httpStatus: result.status };
        }
        return { operationId, status: "unavailable", httpStatus: result.status, data: result.body };
      }),
    );
    const servedCount = described.filter((op) => op.served).length;
    const okCount = reads.filter((read) => read.status === "ok").length;
    let status: ManifestSection["status"];
    if (readIds.length > 0) {
      status = okCount === readIds.length ? "available" : okCount > 0 ? "partial" : "unavailable";
    } else {
      status = servedCount === described.length ? "available" : servedCount > 0 ? "partial" : "unavailable";
    }
    return { status, operations: described, ...(readIds.length > 0 ? { reads } : {}) };
  };

  const [capabilities, projections, twin, governance, work, continuity] = await Promise.all([
    readSection("capabilities"),
    readSection("projections"),
    readSection("twin"),
    readSection("governance"),
    readSection("work"),
    readSection("continuity"),
  ]);
  steps.push({ id: "connection-manifest", status: "ok", httpStatus: null });

  return finish(
    "paired",
    platform,
    {
      gateway: { status: "available", operations: gatewayIndex(operations) },
      capabilities,
      projections,
      twin,
      governance,
      work,
      continuity,
    },
    identity,
    access,
  );
}
