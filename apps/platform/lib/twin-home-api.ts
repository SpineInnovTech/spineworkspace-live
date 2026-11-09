import { buildTwinRequest, parseTwinContextSummary, parseTwinHistory, parseTwinResult, TWIN_HISTORY_CURSOR, type TwinHomeScope } from "./twin-home-model";
import type { TwinContextRecordRef } from "./twin/context-record";

export class TwinApiError extends Error {
  readonly kind: "expired" | "denied" | "error" | "unknown";

  constructor(kind: "expired" | "denied" | "error" | "unknown", message: string) {
    super(message);
    this.name = "TwinApiError";
    this.kind = kind;
  }
}

type Fetcher = typeof fetch;
const ENDPOINT = "/api/v1/twin";

function rejectHttp(response: Response, writing: boolean): void {
  if (response.status === 401) throw new TwinApiError("expired", "Your session expired. Sign in again to continue.");
  if (response.status === 403) throw new TwinApiError("denied", "Your current access does not permit this Twin request.");
  if (!response.ok) {
    if (writing && response.status >= 500) throw new TwinApiError("unknown", "No confirmed response was received. Check recent runs; this request may still have completed.");
    throw new TwinApiError("error", writing ? "Twin could not accept this request. Review the objective and your current access." : "Recent runs could not be loaded. Your history has not been replaced with an empty result.");
  }
}

export async function readTwinHistory(scope: TwinHomeScope, signal: AbortSignal, fetcher: Fetcher = fetch, cursor?: string | null) {
  try {
    if (cursor != null && !TWIN_HISTORY_CURSOR.test(cursor)) throw new TwinApiError("error", "This history link is invalid. Open the newest runs to continue.");
    const endpoint = cursor ? `${ENDPOINT}?${new URLSearchParams({ cursor })}` : ENDPOINT;
    const response = await fetcher(endpoint, { credentials: "same-origin", cache: "no-store", signal });
    rejectHttp(response, false);
    return parseTwinHistory(await response.json(), scope);
  } catch (error) {
    if (error instanceof TwinApiError || signal.aborted) throw error;
    throw new TwinApiError("error", "Recent runs could not be verified. No unverified history is shown.");
  }
}

/** One explicit submission. Do not retry POST or add client-supplied authority. */
export async function submitTwinObjective(scope: TwinHomeScope, question: string, evidence: string, signal: AbortSignal, fetcher: Fetcher = fetch, contextRecord?: TwinContextRecordRef | null) {
  const body = buildTwinRequest(question, evidence, contextRecord);
  try {
    const response = await fetcher(ENDPOINT, {
      method: "POST", credentials: "same-origin", cache: "no-store", signal,
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    rejectHttp(response, true);
    const value: unknown = await response.json();
    return { record: parseTwinResult(value, scope), businessContext: parseTwinContextSummary(value) };
  } catch (error) {
    if (error instanceof TwinApiError) throw error;
    throw new TwinApiError("unknown", "The result could not be confirmed. Check recent runs before starting another request; closing this page does not cancel server work.");
  }
}
