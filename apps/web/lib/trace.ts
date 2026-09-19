/**
 * Client-side trace propagation.
 *
 * Every UI call carries a trace id (per request), a correlation id (per
 * browser session chain), and — on mutating requests — an idempotency key,
 * so any chain can be reconstructed end-to-end. Callers may override any
 * header explicitly; the generator only fills gaps.
 *
 * Canon: trace_id, correlation_id, idempotency_key are part of the
 * constitutional traceability ID set. See ARCHITECTURE_LOCK_v2.md.
 */

const CORRELATION_STORAGE_KEY = "iw_correlation_id";

function randomSegment(length = 8): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, length);
}

/** Fresh trace id — one per request. */
export function createTraceId(): string {
  return `trc_${Date.now().toString(36)}_${randomSegment(10)}`;
}

/**
 * Correlation id — stable for the life of a browser session so that every
 * call made during one user interaction chain shares one correlation id.
 */
export function getCorrelationId(): string {
  if (typeof window === "undefined") return `cor_server_${randomSegment(10)}`;
  try {
    let id = window.sessionStorage.getItem(CORRELATION_STORAGE_KEY);
    if (!id) {
      id = `cor_${Date.now().toString(36)}_${randomSegment(10)}`;
      window.sessionStorage.setItem(CORRELATION_STORAGE_KEY, id);
    }
    return id;
  } catch {
    return `cor_${Date.now().toString(36)}_${randomSegment(10)}`;
  }
}

/** Idempotency key — per mutating request. */
export function createIdempotencyKey(): string {
  return `idem_${Date.now().toString(36)}_${randomSegment(12)}`;
}

export interface TraceHeaders {
  "x-trace-id": string;
  "x-correlation-id": string;
  "x-idempotency-key"?: string;
}

/**
 * Build trace headers for an outgoing request. Existing caller headers win.
 * `method` defaults to GET; mutating methods also receive an idempotency key
 * unless the caller supplied one.
 */
export function traceHeaders(
  method: string | undefined,
  existing?: HeadersInit
): Record<string, string> {
  const headers: Record<string, string> = {
    "x-trace-id": createTraceId(),
    "x-correlation-id": getCorrelationId(),
  };

  const normalized: Record<string, unknown> =
    existing === undefined
      ? {}
      : existing instanceof Headers
        ? Object.fromEntries(existing.entries())
        : Array.isArray(existing)
          ? Object.fromEntries(existing)
          : (existing as Record<string, unknown>);

  const isMutation = (method ?? "GET").toUpperCase() !== "GET";
  const callerSupplied = (key: string) =>
    Object.keys(normalized).some((h) => h.toLowerCase() === key);

  if (isMutation && !callerSupplied("x-idempotency-key")) {
    headers["x-idempotency-key"] = createIdempotencyKey();
  }

  return headers;
}
