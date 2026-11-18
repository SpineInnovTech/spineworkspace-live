import type { WorkspaceTwinAnswer, WorkspaceTwinSignals } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER } from "./board-scope";
import { TWIN_EVIDENCE_LIMIT, TWIN_QUESTION_LIMIT } from "./twin-home-model";
import { parseTwinOutput, type TwinScope } from "./workspace-twin";

export class TwinApiError extends Error {
  readonly kind: "expired" | "denied" | "error" | "unknown";

  constructor(kind: "expired" | "denied" | "error" | "unknown", message: string) {
    super(message);
    this.name = "TwinApiError";
    this.kind = kind;
  }
}

type Fetcher = typeof fetch;
const ASK = "/api/v1/workspace-twin/ask";
const SIGNALS = "/api/v1/workspace-twin/signals";

function actor(boardScope: string): TwinScope {
  let parts: unknown;
  try {
    parts = JSON.parse(decodeURIComponent(boardScope));
  } catch {
    throw new TwinApiError("error", "The current workspace scope is invalid.");
  }
  if (!Array.isArray(parts) || parts.length !== 3 || !parts.every((value) => typeof value === "string" && value)) {
    throw new TwinApiError("error", "The current workspace scope is invalid.");
  }
  return { tenantId: parts[0], workspaceId: parts[1], principalId: parts[2] };
}

function workspaceQuery(question: string, evidence: string, entityId?: string) {
  const clean = question.trim();
  const context = evidence.trim();
  if (clean.length < 3) throw new TwinApiError("error", "Describe an objective using at least 3 characters.");
  if (clean.length > TWIN_QUESTION_LIMIT) throw new TwinApiError("error", "Keep your objective within 2,000 characters.");
  if (context.length > TWIN_EVIDENCE_LIMIT) throw new TwinApiError("error", "Keep the supplied context within 4,000 characters.");
  const query = context ? `${clean}\n\nContext supplied by you:\n${context}` : clean;
  if (query.length > 8000) throw new TwinApiError("error", "Keep the objective and supplied context within the workspace Twin limit.");
  if (entityId !== undefined && (!entityId.trim() || entityId.length > 240)) {
    throw new TwinApiError("error", "The selected business record is not valid.");
  }
  return { query, ...(entityId ? { entity_id: entityId } : {}) };
}

async function problemCode(response: Response) {
  const problem: unknown = await response.json().catch(() => null);
  return problem && typeof problem === "object" && "error" in problem && typeof problem.error === "string" ? problem.error : undefined;
}

function rejectHttp(response: Response, writing: boolean, code?: string): void {
  if (response.status === 401) throw new TwinApiError("expired", "Your session expired. Sign in again to continue.");
  if (response.status === 403) throw new TwinApiError("denied", "Your current access does not permit this Twin request.");
  if (response.status === 410) throw new TwinApiError("error", "This Twin route is retired.");
  if (response.status === 409 && code === "twin_domain_evidence_not_supported") {
    throw new TwinApiError("error", "Business evidence is not yet available with domain-restricted access. You can ask about text you supply. Workspace memory is not used.");
  }
  if (response.status === 409) {
    throw new TwinApiError("error", "The selected context or runtime activation has changed. Review it before continuing.");
  }
  if (!response.ok) {
    if (writing && response.status >= 500) {
      throw new TwinApiError("unknown", "No confirmed response was received. This request may still have completed. Closing this page does not cancel server work.");
    }
    throw new TwinApiError("error", writing ? "Twin could not accept this request. Review the objective and your current access." : "Admitted business records could not be loaded.");
  }
}

async function readEnvelope(response: Response, boardScope: string) {
  const envelope: unknown = await response.json();
  if (!envelope || typeof envelope !== "object" || !("scope" in envelope) || envelope.scope !== boardScope || !("data" in envelope)) {
    throw new TwinApiError("error", "Twin returned an unsupported response. No unverified result is shown.");
  }
  return envelope.data;
}

/** Admitted records for the current workspace. This is not saved chat history. */
export async function readTwinSignals(boardScope: string, signal: AbortSignal, fetcher: Fetcher = fetch): Promise<WorkspaceTwinSignals> {
  const scope = actor(boardScope);
  try {
    const response = await fetcher(SIGNALS, {
      credentials: "same-origin",
      cache: "no-store",
      signal,
      headers: { [BOARD_SCOPE_HEADER]: boardScope },
    });
    const code = response.ok ? undefined : await problemCode(response);
    rejectHttp(response, false, code);
    const data = parseTwinOutput("signals", await readEnvelope(response, boardScope), scope);
    if (!data) throw new TwinApiError("error", "Admitted business records could not be verified.");
    return data;
  } catch (error) {
    if (error instanceof TwinApiError || signal.aborted) throw error;
    throw new TwinApiError("error", "Admitted business records could not be verified.");
  }
}

/** One ask on the supported workspace Twin service. Do not retry POST or send actor claims. */
export async function submitTwinObjective(
  boardScope: string,
  question: string,
  evidence: string,
  signal: AbortSignal,
  fetcher: Fetcher = fetch,
  entityId?: string,
): Promise<WorkspaceTwinAnswer> {
  const scope = actor(boardScope);
  const body = workspaceQuery(question, evidence, entityId);
  try {
    const response = await fetcher(ASK, {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      signal,
      headers: { "content-type": "application/json", [BOARD_SCOPE_HEADER]: boardScope },
      body: JSON.stringify(body),
    });
    const code = response.ok ? undefined : await problemCode(response);
    rejectHttp(response, true, code);
    const data = parseTwinOutput("ask", await readEnvelope(response, boardScope), scope);
    if (!data) throw new TwinApiError("unknown", "The result could not be confirmed. Closing this page does not cancel server work.");
    return data;
  } catch (error) {
    if (error instanceof TwinApiError) throw error;
    throw new TwinApiError("unknown", "The result could not be confirmed. Closing this page does not cancel server work.");
  }
}
