/**
 * `@spineworkspace/workbench-platform-adapter` — the only sanctioned path from a domain Workbench to the Platform.
 *
 * Every Workbench (Account Success, Business Intelligence, the other eleven) reaches the Spine Intelligence Platform
 * through these three calls and nothing else:
 *
 *   createWorkbenchSession()  Clerk session → GET /api/v1/workbench/actor
 *   readProjection(kind)      → GET /api/v1/projections/:kind
 *   submitAction(intent)      → governed proposal → approval → execution → readback
 *
 * There is no Supabase client here, no local dataset, and no direct write. A Workbench that bypasses this module is
 * doing something the Platform cannot govern, which is the failure this package exists to make impossible.
 *
 * Contracts that the Gateway does not implement yet return `unavailable` and actions throw `ContractUnavailableError`.
 * That is deliberate: a ported Workbench must degrade visibly, never invent business data or silently write.
 */

export interface WorkbenchActor {
  userId: string;
  tenantId: string;
  workspaceId: string | null;
  /** The first of the actor's roles, for screens that show one. */
  role: string | null;
  roles: readonly string[];
}

export type SessionResult =
  | { state: "ready"; actor: WorkbenchActor }
  | { state: "unauthenticated" }
  | { state: "unavailable"; reason: string };

export type ProjectionResult =
  | { state: "ready"; data: unknown }
  | { state: "unauthenticated" }
  | { state: "unavailable"; reason: string };

export interface SubmissionResult {
  state: "accepted";
  proposalId: string;
}

export interface AdapterOptions {
  /** Gateway origin, e.g. https://gateway.spineworkspace.com */
  baseUrl: string;
  /** Returns the caller's credential headers (session cookie or bearer). Injected, never read from globals. */
  headers: () => Record<string, string>;
  fetchImpl?: typeof fetch;
}

export class ContractUnavailableError extends Error {
  constructor(readonly contract: string) {
    super(
      `The Platform does not yet serve ${contract}. A Workbench must not write directly; the action was refused.`
    );
    this.name = "ContractUnavailableError";
  }
}

const ACTOR_PATH = "/api/v1/workbench/actor";
const projectionPath = (kind: string) => `/api/v1/projections/${encodeURIComponent(kind)}`;
/**
 * The governed proposal-creation contract a Workbench intent needs. The Gateway does not serve it yet:
 * `/api/v1/govern/approvals` is the approval queue and answers only GET. Capability prepare/approve/execute moves behind
 * Govern and the Gateway in the `apps/web` exit (Pure Platform plan, phase W1); until then submission is refused here,
 * before any request, rather than posted to a route that cannot create a proposal.
 */
const PROPOSAL_CONTRACT = "governed proposal creation (Pure Platform phase W1)";

/** Gateway answers 401 for a missing session **and** for a route it does not serve, so both map to a stated state. */
function classify(status: number, contract: string): SessionResult | ProjectionResult {
  if (status === 401 || status === 403) return { state: "unauthenticated" };
  return { state: "unavailable", reason: `${contract} answered ${status}` };
}

export async function createWorkbenchSession(options: AdapterOptions): Promise<SessionResult> {
  const doFetch = options.fetchImpl ?? fetch;
  let response: Response;
  try {
    response = await doFetch(new URL(ACTOR_PATH, options.baseUrl).toString(), {
      headers: { accept: "application/json", ...options.headers() },
      credentials: "include",
    });
  } catch (error) {
    return { state: "unavailable", reason: `actor request failed: ${(error as Error).name}` };
  }
  if (!response.ok) return classify(response.status, ACTOR_PATH) as SessionResult;

  // The published GatewayActor contract: { actor_id, actor_type, tenant_id, workspace_id, roles }.
  const payload = (await response.json()) as Record<string, unknown>;
  const userId = payload["actor_id"];
  const tenantId = payload["tenant_id"];
  if (typeof userId !== "string" || !userId || typeof tenantId !== "string" || !tenantId) {
    return { state: "unavailable", reason: "actor payload carried no actor/tenant identity" };
  }
  const roles = Array.isArray(payload["roles"])
    ? (payload["roles"] as unknown[]).filter((role): role is string => typeof role === "string" && role.length > 0)
    : [];
  const workspaceId = payload["workspace_id"];
  return {
    state: "ready",
    actor: {
      userId,
      tenantId,
      workspaceId: typeof workspaceId === "string" && workspaceId ? workspaceId : null,
      role: roles[0] ?? null,
      roles,
    },
  };
}

export async function readProjection(
  kind: string,
  options: AdapterOptions
): Promise<ProjectionResult> {
  const doFetch = options.fetchImpl ?? fetch;
  const contract = projectionPath(kind);
  let response: Response;
  try {
    response = await doFetch(new URL(contract, options.baseUrl).toString(), {
      headers: { accept: "application/json", ...options.headers() },
      credentials: "include",
    });
  } catch (error) {
    return { state: "unavailable", reason: `projection request failed: ${(error as Error).name}` };
  }
  if (!response.ok) return classify(response.status, contract) as ProjectionResult;
  return { state: "ready", data: await response.json() };
}

/**
 * Submits an intent for governed execution. It never writes to a provider: it asks the Platform for a proposal, which a
 * human must approve. Where the governance contract is absent the call throws rather than falling back to a local write.
 */
export async function submitAction(
  intent: { capability: string; target: string; payload?: Record<string, unknown>; reason: string },
  options: AdapterOptions
): Promise<SubmissionResult> {
  // Refused before any request: there is no governed proposal-creation contract to call yet (see PROPOSAL_CONTRACT).
  void intent;
  void options;
  throw new ContractUnavailableError(PROPOSAL_CONTRACT);
}
