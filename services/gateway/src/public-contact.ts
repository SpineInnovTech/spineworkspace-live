const MAX_REQUEST_BYTES = 64 * 1024;
const MAX_RESPONSE_BYTES = 16 * 1024;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OPTIONAL_FIELDS = [
  "company",
  "request_kind",
  "type",
  "source_surface",
  "priority",
  "severity",
  "owner",
  "submitted_at",
] as const;
const EXTERNAL_RESULT_FIELDS = [
  "external_system",
  "external_ticket_id",
  "external_status",
] as const;

type ContactRateLimiter = {
  limit(input: { key: string }): Promise<{ success: boolean }>;
};

export interface PublicContactOptions {
  rateLimiter?: ContactRateLimiter;
  forward(request: Request): Promise<Response>;
}

type ReadBodyResult =
  | { ok: true; bytes: Uint8Array }
  | { ok: false; reason: "invalid" | "too_large" };

function jsonResponse(
  status: number,
  body: Record<string, unknown>,
  headers: HeadersInit = {}
): Response {
  const responseHeaders = new Headers(headers);
  responseHeaders.set("Content-Type", "application/json; charset=utf-8");
  responseHeaders.set("Cache-Control", "no-store");
  return new Response(JSON.stringify(body), { status, headers: responseHeaders });
}

function failure(status: number, error: string, headers?: HeadersInit): Response {
  return jsonResponse(status, { error }, headers);
}

async function readBoundedBody(
  stream: ReadableStream<Uint8Array> | null,
  maxBytes: number
): Promise<ReadBodyResult> {
  if (!stream) return { ok: false, reason: "invalid" };
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        return { ok: false, reason: "too_large" };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, reason: "invalid" };
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { ok: true, bytes };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function sanitizeMetadata(value: unknown): Record<string, string | number | boolean> | undefined {
  if (!isRecord(value)) return undefined;
  const result: Record<string, string | number | boolean> = {};

  for (const [key, entry] of Object.entries(value)) {
    if (Object.keys(result).length >= 20) break;
    if (!key || key.length > 64) continue;
    if (typeof entry === "string") {
      const normalized = entry.trim();
      if (normalized && normalized.length <= 500) result[key] = normalized;
    } else if (typeof entry === "number" && Number.isFinite(entry)) {
      result[key] = entry;
    } else if (typeof entry === "boolean") {
      result[key] = entry;
    }
  }

  return Object.keys(result).length > 0 ? result : undefined;
}

function buildPayload(value: unknown): Record<string, unknown> | null {
  if (!isRecord(value)) return null;
  if (typeof value.company_website === "string" && value.company_website.trim()) return null;

  const name = typeof value.name === "string" ? value.name.trim() : "";
  const email = typeof value.email === "string" ? value.email.trim() : "";
  const message = typeof value.message === "string" ? value.message.trim() : "";
  if (
    !name ||
    name.length > 200 ||
    !email ||
    email.length > 254 ||
    !EMAIL_PATTERN.test(email) ||
    !message ||
    message.length > 10_000
  ) {
    return null;
  }

  const payload: Record<string, unknown> = { name, email, message };
  for (const field of OPTIONAL_FIELDS) {
    const raw = value[field];
    if (typeof raw !== "string") continue;
    const normalized = raw.trim();
    if (normalized && normalized.length <= 500) payload[field] = normalized;
  }
  const metadata = sanitizeMetadata(value.metadata);
  if (metadata) payload.metadata = metadata;
  return payload;
}

async function parseAdminResult(response: Response): Promise<Record<string, unknown> | null> {
  const contentType = response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (contentType !== "application/json") return null;
  const length = Number(response.headers.get("content-length"));
  if (Number.isFinite(length) && length > MAX_RESPONSE_BYTES) return null;

  const read = await readBoundedBody(response.body, MAX_RESPONSE_BYTES);
  if (!read.ok) return null;
  try {
    const parsed: unknown = JSON.parse(new TextDecoder().decode(read.bytes));
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function safeRetryAfter(value: string | null): string {
  return value && /^\d{1,5}$/.test(value.trim()) ? value.trim() : "60";
}

async function mapAdminResponse(response: Response): Promise<Response> {
  if (response.status === 429) {
    return failure(429, "rate_limited", {
      "Retry-After": safeRetryAfter(response.headers.get("Retry-After")),
    });
  }
  if (response.status === 400 || response.status === 422) {
    return failure(400, "invalid_request");
  }
  if (response.status >= 500) {
    return failure(503, "contact_unavailable");
  }
  if (response.status !== 201) {
    return failure(502, "contact_unavailable");
  }

  const result = await parseAdminResult(response);
  if (result?.success !== true || typeof result.id !== "string" || !result.id.trim()) {
    return failure(502, "contact_unavailable");
  }

  const accepted: Record<string, unknown> = { success: true, id: result.id.trim() };
  for (const field of EXTERNAL_RESULT_FIELDS) {
    const value = result[field];
    if (typeof value === "string" || value === null) accepted[field] = value;
  }
  return jsonResponse(201, accepted);
}

/**
 * Validates the public contact payload at the canonical Gateway boundary,
 * applies the existing shared rate-limit binding, and normalizes Admin errors.
 * CORS remains owned by the existing route-scoped policy in index.ts.
 */
export async function handlePublicContactRequest(
  request: Request,
  options: PublicContactOptions
): Promise<Response> {
  const contentType = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (contentType !== "application/json") return failure(415, "json_required");

  const contentLength = request.headers.get("content-length");
  if (contentLength && /^\d+$/.test(contentLength) && Number(contentLength) > MAX_REQUEST_BYTES) {
    return failure(413, "request_too_large");
  }

  const read = await readBoundedBody(request.body, MAX_REQUEST_BYTES);
  if (!read.ok)
    return failure(
      read.reason === "too_large" ? 413 : 400,
      read.reason === "too_large" ? "request_too_large" : "invalid_request"
    );

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(new TextDecoder().decode(read.bytes));
  } catch {
    return failure(400, "invalid_request");
  }
  const payload = buildPayload(parsedBody);
  if (!payload) return failure(400, "invalid_request");

  if (!options.rateLimiter) return failure(503, "contact_unavailable");
  const clientIp = request.headers.get("CF-Connecting-IP")?.trim().slice(0, 128) || "unknown";
  try {
    const result = await options.rateLimiter.limit({
      key: JSON.stringify(["public-contact", clientIp]),
    });
    if (!result || typeof result.success !== "boolean") {
      return failure(503, "contact_unavailable");
    }
    if (!result.success) return failure(429, "rate_limited", { "Retry-After": "60" });
  } catch {
    return failure(503, "contact_unavailable");
  }

  const headers = new Headers({
    "Content-Type": "application/json",
    Accept: "application/json",
  });
  const forwardedRequest = new Request(request.url, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });

  try {
    return await mapAdminResponse(await options.forward(forwardedRequest));
  } catch {
    return failure(503, "contact_unavailable");
  }
}
