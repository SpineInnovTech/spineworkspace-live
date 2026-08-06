/**
 * Browser-side resolution of the Gateway base URL.
 *
 * The variable and its schema are owned by `shared-env.ts`. This module exists
 * only to read `process.env` once, at call time, and to make "not configured"
 * an explicit, catchable state rather than a silent fallback.
 *
 * Architecture §16.7: "The browser calls one typed Gateway client using one
 * variable, `NEXT_PUBLIC_IW_API_URL`." No route, hook, or component may read a
 * different variable or hard-code a host.
 *
 * OneAuth spec §15.1(8) requires removing direct and fallback API URLs.
 * A fallback is worse than an error in both directions: a localhost default
 * makes a broken deployment look empty, and a production default makes a
 * misconfigured dev build write to production.
 */

import { validateClientEnv, type ClientEnv } from "./shared-env";

const ENV_VAR = "NEXT_PUBLIC_IW_API_URL";

export class GatewayNotConfiguredError extends Error {
  readonly code = "GATEWAY_NOT_CONFIGURED";

  constructor() {
    super(
      `${ENV_VAR} is not set. The Workbench reaches canonical data only through ` +
        `the Gateway; there is no direct provider, database, or localhost fallback.`
    );
    this.name = "GatewayNotConfiguredError";
  }
}

/**
 * Next.js inlines `process.env.NEXT_PUBLIC_*` at build time only for literal
 * member expressions, so the property access must be written out in full.
 */
function readClientEnv(): ClientEnv {
  return validateClientEnv({
    NEXT_PUBLIC_IW_API_URL: process.env.NEXT_PUBLIC_IW_API_URL,
    NEXT_PUBLIC_IW_AUTH_URL: process.env.NEXT_PUBLIC_IW_AUTH_URL,
    NEXT_PUBLIC_IW_CLIENT_ID: process.env.NEXT_PUBLIC_IW_CLIENT_ID,
    NEXT_PUBLIC_IW_ENVIRONMENT: process.env.NEXT_PUBLIC_IW_ENVIRONMENT,
  });
}

/** True when the Gateway URL is configured. Use to render a setup state. */
export function isGatewayConfigured(): boolean {
  const value = readClientEnv().NEXT_PUBLIC_IW_API_URL;
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * The Gateway origin, without a trailing slash.
 * Throws `GatewayNotConfiguredError` when unset — deliberately, so a
 * misconfigured environment fails visibly rather than appearing to work.
 */
export function getGatewayBaseUrl(): string {
  const value = readClientEnv().NEXT_PUBLIC_IW_API_URL;
  if (!value || value.trim().length === 0) throw new GatewayNotConfiguredError();
  return value.trim().replace(/\/+$/, "");
}

/** Absolute Gateway URL for a `/api/v1/...` path. */
export function gatewayUrl(path: string, params?: Record<string, string>): string {
  const url = new URL(`${getGatewayBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) url.searchParams.set(key, value);
    }
  }
  return url.toString();
}
