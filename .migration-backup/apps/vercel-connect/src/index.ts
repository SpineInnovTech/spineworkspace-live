import { timingSafeEqual } from "node:crypto";
import { Hono } from "hono";
import { deleteTokenCacheEntry, getTokenResponse, type ConnectTokenParams } from "@vercel/connect";
import { getVercelOidcToken } from "@vercel/oidc";
import type { ConnectJob } from "@spineworkspace/contracts";
import { runConnectSweep, type RunnerDeps } from "./runner";

// Credential-bearing egress for organization installations. It mints Vercel
// Connect tokens in this process only and delivers normalized records to the
// Cloudflare Gateway, which keeps the binding authority and Pipeline admission.

type Env = Partial<Record<
  "CRON_SECRET" | "CLOUDFLARE_GATEWAY_URL" | "CONNECT_SERVICE_AUDIENCE" | "CONNECT_RUN_BUDGET_MS" | "NODE_ENV",
  string | undefined
>>;

export function gatewayOrigin(value: string | undefined, development: boolean): URL | null {
  try {
    const url = new URL(value ?? "");
    const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (url.protocol !== "https:" && !(development && loopback && url.protocol === "http:")) return null;
    if (url.username || url.password || url.search || url.hash || url.pathname !== "/") return null;
    return url;
  } catch {
    return null;
  }
}

export function cronAuthorized(header: string | undefined, secret: string | undefined): boolean {
  if (!secret || secret.length < 32 || !header) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const supplied = Buffer.from(header);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

const tokenParams = (job: ConnectJob): ConnectTokenParams => ({
  subject: { type: "app" },
  installationId: job.installationId,
});

export function productionDeps(env: Env): RunnerDeps | null {
  const gateway = gatewayOrigin(env.CLOUDFLARE_GATEWAY_URL, env.NODE_ENV !== "production");
  const audience = env.CONNECT_SERVICE_AUDIENCE?.trim();
  if (!gateway || !audience || !audience.startsWith("https://")) return null;
  const budget = Number(env.CONNECT_RUN_BUDGET_MS ?? 100_000);
  return {
    gateway,
    serviceToken: () => getVercelOidcToken({ audience }),
    providerToken: async (job) => {
      const response = await getTokenResponse(job.connectorUid, tokenParams(job));
      return { token: response.token, ...(response.installationId ? { installationId: response.installationId } : {}) };
    },
    forgetProviderToken: (job) => deleteTokenCacheEntry(job.connectorUid, tokenParams(job)),
    budgetMs: Number.isInteger(budget) && budget >= 10_000 && budget <= 280_000 ? budget : 100_000,
  };
}

export function createConnectApp(options: {
  env?: () => Env;
  deps?: (env: Env) => RunnerDeps | null;
} = {}) {
  const app = new Hono();
  const env = options.env ?? (() => process.env as Env);
  const deps = options.deps ?? productionDeps;
  const health = (c: { json: (body: unknown, status?: number, headers?: Record<string, string>) => Response }) =>
    c.json({ status: "ok", service: "connect" }, 200, { "cache-control": "no-store" });
  const run = async (c: { req: { header: (name: string) => string | undefined }; json: (body: unknown, status?: number, headers?: Record<string, string>) => Response }) => {
    const current = env();
    if (!current.CRON_SECRET) return c.json({ error: "connect_unconfigured" }, 503, { "cache-control": "no-store" });
    if (!cronAuthorized(c.req.header("authorization"), current.CRON_SECRET)) {
      return c.json({ error: "unauthorized" }, 401, { "cache-control": "no-store" });
    }
    const runnerDeps = deps(current);
    if (!runnerDeps) return c.json({ error: "connect_unconfigured" }, 503, { "cache-control": "no-store" });
    try {
      return c.json(await runConnectSweep(runnerDeps), 200, { "cache-control": "no-store" });
    } catch {
      // Claim failures carry no record or credential detail.
      return c.json({ error: "connect_run_unavailable" }, 503, { "cache-control": "no-store" });
    }
  };
  for (const prefix of ["", "/_connect"]) {
    app.get(`${prefix}/health`, (c) => health(c));
    // Vercel Cron issues GET; an operator may POST with the same secret.
    app.get(`${prefix}/run`, (c) => run(c));
    app.post(`${prefix}/run`, (c) => run(c));
  }
  app.notFound((c) => c.json({ error: "not_found" }, 404));
  return app;
}

export default createConnectApp();
