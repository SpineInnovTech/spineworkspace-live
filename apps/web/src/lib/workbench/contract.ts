/**
 * Workbench read contract.
 *
 * These types mirror `services/gateway/src/platform-discovery.ts` exactly. They
 * are not an idealised shape — an earlier revision of this file was written
 * from the specification instead of the running Gateway, and every guard
 * rejected every real response. The Gateway is the sole projection authority
 * (Architecture §16.7), so the contract is whatever it emits.
 *
 * When the Gateway's shape changes, change it there first and mirror it here.
 * Do not add fields the Gateway does not send.
 *
 * Frontend vocabulary stays fixed: Entity, Projection, Capability, Signal,
 * Context, Doc, Twin. No `L1`/`L2`/`L4`/`L7`, no service or store names.
 *
 * The product says Tables, Views and Docs. Two of those are these types under a
 * user-facing name — a Table is an Entity collection, a View *is* a Projection.
 * Do not add a `View` type alongside `Projection`; that is naming drift, and it
 * produces two things that must be kept in sync forever.
 *
 * `Doc` is the exception: a genuinely new primitive with no kernel equivalent,
 * and it is not in this contract yet because the Gateway does not serve it.
 * When it does, it arrives here — not as a parallel client.
 */

// ─── Envelope ────────────────────────────────────────────────────────────────

/** Overall usability of a response. `degraded` means some inputs failed. */
export type PlatformState = "ready" | "partial" | "degraded" | "pending";

/**
 * Every platform read is wrapped in this envelope. `errors` names inputs that
 * could not be resolved — it is populated on a 200, because a partial answer
 * is still an answer as long as the gaps are stated.
 */
export interface PlatformResponse<T> {
  contractVersion: string;
  traceId: string;
  tenantId: string;
  workspaceId: string;
  generatedAt: string;
  freshness: string;
  state: PlatformState;
  data: T;
  errors?: Record<string, string>;
  provenance?: Record<string, unknown>;
}

/** The contract version this client is written against. */
export const WORKSPACE_DISCOVERY_CONTRACT = "workspace-discovery.v1";

// ─── Navigation ──────────────────────────────────────────────────────────────

export type NavAccess = "read" | "operate" | "admin";
export type NavVisibility = "visible" | "hidden" | "disabled";

export interface NavigationItem {
  id: string;
  label: string;
  icon?: string;
  route: string;
  projectionId?: string;
  visibility: NavVisibility;
  access: NavAccess;
  badge?: { value: number; severity?: "info" | "warning" | "critical" };
  /** Present when the Gateway disabled the item. Shown, never swallowed. */
  reasonDisabled?: string;
}

export interface NavigationSection {
  id: string;
  label: string;
  items: NavigationItem[];
}

/** Renderable items. `hidden` is the only state the shell omits entirely. */
export function visibleItems(section: NavigationSection): NavigationItem[] {
  return section.items.filter((item) => item.visibility !== "hidden");
}

export function isNavigable(item: NavigationItem): boolean {
  return item.visibility === "visible";
}

// ─── Capability ──────────────────────────────────────────────────────────────

/**
 * The Gateway's capability entry is deliberately thin today. It carries no
 * decision, so the client must not infer one: a capability's presence means it
 * exists, not that it is permitted. Execution remains the authority.
 */
export interface Capability {
  id: string;
  title: string;
  access: string;
}

/**
 * Discovery does not yet resolve capabilities — `platform-discovery.ts` returns
 * an empty array and reports it under `errors.capabilities`. Treating that
 * emptiness as "denied" would hide the whole product; treating it as "allowed"
 * would violate the Authority Law. So the client asks the envelope which it is.
 */
export function capabilitiesWereResolved(
  response: PlatformResponse<WorkspaceDiscovery>
): boolean {
  return response.errors?.capabilities === undefined;
}

// ─── Discovery ───────────────────────────────────────────────────────────────

export type ResourceHealth = "healthy" | "degraded" | "unavailable";

export interface ProjectionSummary {
  id: string;
  route: string;
  state: string;
}

export interface ConnectorCounts {
  available: number;
  connected: number;
  degraded: number;
  syncRunning: number;
}

export interface ContinuityState {
  freshness: string;
  lastHydratedAt?: string;
  contextAvailable: boolean;
}

export interface WorkspaceDiscovery {
  navigation: NavigationSection[];
  projections: ProjectionSummary[];
  connectors: ConnectorCounts;
  capabilities: Capability[];
  approvals: { pending: number; urgent: number };
  continuity: ContinuityState;
  health: {
    gateway: ResourceHealth;
    spine: ResourceHealth;
    integrations: ResourceHealth;
  };
}

// ─── Guards ──────────────────────────────────────────────────────────────────

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPlatformEnvelope(value: unknown): value is PlatformResponse<unknown> {
  if (!isRecord(value)) return false;
  return (
    typeof value.contractVersion === "string" &&
    typeof value.tenantId === "string" &&
    typeof value.generatedAt === "string" &&
    typeof value.state === "string" &&
    "data" in value
  );
}

/**
 * Narrow a discovery response.
 *
 * Strict on structure, permissive on emptiness. A tenant with no connectors and
 * no capabilities is a real state the shell must render; a payload missing
 * `navigation` is a broken read. Those look identical to a user, so only one of
 * them may render as content.
 */
export function isWorkspaceDiscoveryResponse(
  value: unknown
): value is PlatformResponse<WorkspaceDiscovery> {
  if (!isPlatformEnvelope(value)) return false;
  const data = value.data;
  if (!isRecord(data)) return false;

  return (
    Array.isArray(data.navigation) &&
    Array.isArray(data.projections) &&
    Array.isArray(data.capabilities) &&
    isRecord(data.connectors) &&
    isRecord(data.approvals) &&
    isRecord(data.continuity) &&
    isRecord(data.health)
  );
}

/**
 * A major-version mismatch is not something the client can render around.
 * Consumers reject unknown majors rather than guessing at a shape.
 */
export function isCompatibleContract(contractVersion: string): boolean {
  const [name, major] = [
    contractVersion.replace(/\.v\d+$/, ""),
    contractVersion.match(/\.v(\d+)$/)?.[1],
  ];
  const [expectedName, expectedMajor] = [
    WORKSPACE_DISCOVERY_CONTRACT.replace(/\.v\d+$/, ""),
    WORKSPACE_DISCOVERY_CONTRACT.match(/\.v(\d+)$/)?.[1],
  ];
  return name === expectedName && major === expectedMajor;
}
