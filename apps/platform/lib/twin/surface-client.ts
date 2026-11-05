import {
  isTwinEnvelope,
  type TwinCommandResult,
  type TwinEnvelope,
  type TwinInterventionCommand,
  type TwinIntentCommand,
  type TwinPlanDecisionCommand,
  type TwinResumeCommand,
  type TwinStreamEvent,
} from "./surface-contract";

/**
 * Client-safe session/interaction adapter for the Twin surface.
 *
 * The only network dependency is `base` (default `/api/v1/twin`). A domain app
 * that hosts the surface passes its own `base`; nothing here imports apps/web or
 * any server module.
 */

export interface TwinClientOptions {
  base?: string;
  fetcher?: typeof fetch;
}

const DEFAULT_BASE = "/api/v1/twin";

export function newIdempotencyKey(): string {
  return `k_${crypto.randomUUID().replace(/-/g, "")}`;
}

export class TwinHttpError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
  }
}

export async function fetchEnvelope<T>(
  path: string,
  options: TwinClientOptions = {}
): Promise<TwinEnvelope<T>> {
  const f = options.fetcher ?? fetch;
  const response = await f(`${options.base ?? DEFAULT_BASE}${path}`, {
    credentials: "same-origin",
    headers: { accept: "application/json" },
  });
  const body: unknown = await response.json().catch(() => null);
  if (isTwinEnvelope<T>(body)) return body;
  throw new TwinHttpError(`Twin service responded ${response.status}`, response.status);
}

async function postCommand(
  path: string,
  payload: unknown,
  options: TwinClientOptions
): Promise<TwinCommandResult> {
  const f = options.fetcher ?? fetch;
  let response: Response;
  try {
    response = await f(`${options.base ?? DEFAULT_BASE}${path}`, {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    return {
      outcome: "unavailable",
      message: "Could not reach the Twin service. Nothing was changed.",
      effectConfirmed: false,
    };
  }
  const body = (await response.json().catch(() => null)) as Partial<TwinCommandResult> | null;
  if (body && typeof body.outcome === "string" && typeof body.message === "string") {
    return { ...(body as TwinCommandResult), effectConfirmed: false };
  }
  return {
    outcome: response.status === 403 ? "denied" : "error",
    message: `Twin service responded ${response.status}.`,
    effectConfirmed: false,
  };
}

export function decidePlan(command: TwinPlanDecisionCommand, options: TwinClientOptions = {}) {
  const { workId, ...rest } = command;
  return postCommand(`/work/${encodeURIComponent(workId)}/decision`, rest, options);
}

export function intervene(command: TwinInterventionCommand, options: TwinClientOptions = {}) {
  const { workId, ...rest } = command;
  return postCommand(`/work/${encodeURIComponent(workId)}/intervene`, rest, options);
}

export function resumeWork(command: TwinResumeCommand, options: TwinClientOptions = {}) {
  const { workId, ...rest } = command;
  return postCommand(`/work/${encodeURIComponent(workId)}/resume`, rest, options);
}

/**
 * Submit intent and consume the SSE stream. Resolves when the stream ends.
 * The final state is whatever the stream reported; the caller must not treat a
 * closed stream without `twin_complete` as success.
 */
export async function submitIntent(
  command: TwinIntentCommand,
  onEvent: (event: TwinStreamEvent) => void,
  options: TwinClientOptions & { signal?: AbortSignal } = {}
): Promise<{ completed: boolean }> {
  const f = options.fetcher ?? fetch;
  let response: Response;
  try {
    response = await f(`${options.base ?? DEFAULT_BASE}/intent`, {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": "application/json", accept: "text/event-stream" },
      body: JSON.stringify(command),
      signal: options.signal,
    });
  } catch (error) {
    if ((error as Error).name === "AbortError") return { completed: false };
    onEvent({ type: "error", code: "network", message: "Could not reach the Twin service." });
    return { completed: false };
  }

  if (!response.body || !response.headers.get("content-type")?.includes("text/event-stream")) {
    onEvent({
      type: "error",
      code: response.status === 401 || response.status === 403 ? "forbidden" : `http_${response.status}`,
      message: response.status === 401 ? "Sign in to use the Twin." : `Twin service responded ${response.status}.`,
    });
    return { completed: false };
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let completed = false;

  const dispatch = (frame: string) => {
    const line = frame.split("\n").find((l) => l.startsWith("data:"));
    if (!line) return;
    try {
      const event = JSON.parse(line.slice(5).trim()) as TwinStreamEvent;
      if (event.type === "twin_complete") completed = true;
      onEvent(event);
    } catch {
      // A malformed frame is dropped; completion is only ever set by a real twin_complete.
    }
  };

  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let boundary = buffer.indexOf("\n\n");
      while (boundary !== -1) {
        dispatch(buffer.slice(0, boundary));
        buffer = buffer.slice(boundary + 2);
        boundary = buffer.indexOf("\n\n");
      }
    }
    if (buffer.trim()) dispatch(buffer);
  } catch (error) {
    if ((error as Error).name !== "AbortError") {
      onEvent({ type: "error", code: "stream_interrupted", message: "The connection was interrupted." });
    }
  }
  return { completed };
}
