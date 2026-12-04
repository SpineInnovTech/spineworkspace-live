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
  role: string | null;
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
const ACTIONS_PATH = "/api/v1/govern/approvals";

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

  const payload = (await response.json()) as Record<string, unknown>;
  const userId = payload["user_id"] ?? payload["userId"];
  const tenantId = payload["tenant_id"] ?? payload["tenantId"];
  if (typeof userId !== "string" || typeof tenantId !== "string") {
    return { state: "unavailable", reason: "actor payload carried no user/tenant identity" };
  }
  return {
    state: "ready",
    actor: {
      userId,
      tenantId,
      workspaceId: (payload["workspace_id"] ?? payload["workspaceId"] ?? null) as string | null,
      role: (payload["role"] ?? null) as string | null,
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
  const doFetch = options.fetchImpl ?? fetch;
  let response: Response;
  try {
    response = await doFetch(new URL(ACTIONS_PATH, options.baseUrl).toString(), {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json", ...options.headers() },
      credentials: "include",
      body: JSON.stringify(intent),
    });
  } catch {
    throw new ContractUnavailableError(ACTIONS_PATH);
  }
  if (response.status === 404) throw new ContractUnavailableError(ACTIONS_PATH);
  if (!response.ok) {
    throw new Error(`governed action refused with ${response.status}`);
  }
  const payload = (await response.json()) as Record<string, unknown>;
  const proposalId = payload["proposal_id"] ?? payload["id"];
  if (typeof proposalId !== "string") throw new Error("governed action returned no proposal id");
  return { state: "accepted", proposalId };
}
