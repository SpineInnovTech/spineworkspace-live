/**
 * Environment-aware default Gateway origin.
 *
 * Contract-parity rule: the API path, schema and authorization contract are
 * identical in every environment; only the origin changes. Local development
 * must resolve to the local mesh gateway — never silently fall back to the
 * production deployment. Explicit env configuration (IW_GATEWAY_URL et al.)
 * always wins; this is only the default when nothing is configured.
 *
 * Isomorphic: safe in browser bundles (NEXT_PUBLIC_* is inlined at build).
 */
export function defaultGatewayOrigin(): string {
  const env = process.env.NEXT_PUBLIC_VERCEL_ENV ?? process.env.VERCEL_ENV;
  // The TEST Worker fleet (gateway.test.*) was deliberately removed
  // (founder deployment correction 2026-10-28); Vercel previews have no
  // separate backend and use the one deployed gateway.
  if (env === "production" || env === "preview") return "https://gateway.spineworkspace.com";
  return "http://localhost:8786";
}
