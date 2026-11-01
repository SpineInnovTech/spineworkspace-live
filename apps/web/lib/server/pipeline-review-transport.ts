/** Private MemoryReviewService transport. Callers must resolve membership first. */
export async function fetchPipelineReview(
  kind: "pending" | "approved" | "decision",
  tenantId: string,
  options: { query?: URLSearchParams; body?: Record<string, unknown> } = {}
): Promise<Response> {
  if (!tenantId.trim()) return Response.json({ error: "authentication_required" }, { status: 401 });
  const unavailable = () => Response.json({ error: "memory_review_unavailable" }, { status: 503 });
  let env = (globalThis as Record<symbol, { env?: { PIPELINE?: Fetcher } }>)[Symbol.for("__cloudflare-context__")]?.env;
  if (!env && (process.env.NODE_ENV !== "development" || process.env.VITEST)) {
    try {
      const { getCloudflareContext } = await import("@opennextjs/cloudflare");
      env = (await getCloudflareContext({ async: true })).env as { PIPELINE?: Fetcher };
    } catch { /* Local Next.js has no Worker bindings. */ }
  }
  const query = options.query?.toString();
  const path = `/v1/memory/promotion/${kind}${query ? `?${query}` : ""}`;
  const init: RequestInit = {
    method: kind === "decision" ? "POST" : "GET",
    headers: { "x-tenant-id": tenantId, "content-type": "application/json" },
    ...(kind === "decision" ? { body: JSON.stringify(options.body ?? {}) } : {}),
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  };
  if (env?.PIPELINE) return env.PIPELINE.fetch(new Request(`https://pipeline.internal${path}`, init));
  // Production must have the reviewed service binding. Never fall back to a
  // retired TEST hostname or silently move customer data to another environment.
  if (process.env.NODE_ENV === "production") return unavailable();
  const configured = process.env.PIPELINE_URL;
  const secret = process.env.PIPELINE_SERVICE_SECRET;
  if (!configured || !secret) return unavailable();
  try {
    const origin = new URL(configured);
    if (origin.username || origin.password || origin.search || origin.hash || origin.pathname !== "/" ||
      (origin.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(origin.hostname))) return unavailable();
    return fetch(`${origin.origin}${path}`, { ...init, headers: { ...init.headers, Authorization: `Bearer ${secret}` } });
  } catch { return unavailable(); }
}
