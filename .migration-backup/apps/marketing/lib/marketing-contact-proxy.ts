import { isVercelServicesEnabled } from "@spineworkspace/workbench-config";
import { marketingPublicRequestOrigin } from "./public-request-origin";

const MAX_BODY_BYTES = 64 * 1024;

function hasAllowedPublicOrigin(request: Request, env: Record<string, string | undefined>): boolean {
  const value = request.headers.get("origin");
  // This is an anonymous JSON endpoint; server callers do not send Origin.
  if (!value) return true;
  return value === marketingPublicRequestOrigin(request.headers, env, request.url);
}

/** Anonymous form transport only; identity, cookies and arbitrary destinations are never forwarded. */
export async function forwardMarketingContact(
  request: Request,
  options: { env?: Record<string, string | undefined>; fetcher?: typeof fetch } = {},
): Promise<Response> {
  const env = options.env ?? process.env;
  const failure = (error: string, status: number) => Response.json({ error }, {
    status, headers: { "cache-control": "no-store" },
  });
  if (!isVercelServicesEnabled(env)) return failure("not_found", 404);
  if (request.method !== "POST") return failure("method_not_allowed", 405);
  if (!hasAllowedPublicOrigin(request, env)) return failure("origin_not_allowed", 403);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return failure("json_required", 415);
  }
  let target: URL;
  try {
    const binding = new URL(env.GATEWAY_INTERNAL_URL ?? "");
    if (!/^https?:$/.test(binding.protocol) || binding.username || binding.password || binding.search || binding.hash) {
      return failure("contact_unavailable", 503);
    }
    // Vercel's binding may include a private routing prefix; append to it.
    target = new URL("api/v1/public/contact", `${binding.href.replace(/\/$/, "")}/`);
  } catch { return failure("contact_unavailable", 503); }
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) return failure("request_too_large", 413);
  let body: string;
  try {
    const reader = request.body?.getReader();
    if (!reader) return failure("invalid_request", 400);
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.byteLength;
      if (size > MAX_BODY_BYTES) { await reader.cancel(); return failure("request_too_large", 413); }
      chunks.push(part.value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    body = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(body);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return failure("invalid_request", 400);
  } catch { return failure("invalid_request", 400); }
  try {
    const response = await (options.fetcher ?? fetch)(target, {
      method: "POST", body, cache: "no-store", redirect: "manual",
      headers: { "content-type": "application/json" },
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.headers.get("content-type")?.includes("application/json")) return failure("contact_unavailable", 502);
    const headers = new Headers({ "content-type": "application/json", "cache-control": "no-store" });
    const retryAfter = response.headers.get("retry-after");
    if (retryAfter) headers.set("retry-after", retryAfter);
    return new Response(response.body, { status: response.status, headers });
  } catch { return failure("contact_unavailable", 503); }
}
