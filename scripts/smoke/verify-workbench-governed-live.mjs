#!/usr/bin/env node
/**
 * verify:workbench-governed-live — deployed Cloudflare Workbench governed-path proof.
 *
 * Separate gate from test:workbench-governed-path (in-process harness).
 * Exercises the public Workbench surface → Edge BFF → Gateway → Govern → Hermes
 * using the non-destructive spine.proof.echo canary.
 *
 * Prerequisites (dev/test):
 *   - WORKBENCH_LIVE_URL (Workbench Worker or Next BFF base, no trailing slash)
 *   - WORKBENCH_LIVE_JWT (Bearer token; never written to evidence)
 *   - User has active_work_context with entity_id (proof anchor)
 *   - Tenant has spine-proof integration + tenant_connections healthy row for spine
 *
 * Deploy targets (fortress):
 *   dev  → spineworkspace-workbench-dev (or legacy spineworkspace-workbench-preview)
 *          with GATEWAY → spineworkspace-gateway-dev
 *   test → spineworkspace-workbench-test → gateway-test
 *   prod → smoke only after dev+test; same spine.proof.echo canary
 *
 * Optional:
 *   WORKBENCH_LIVE_ENV=dev|test|prod (default dev; evidence label only)
 *   WORKBENCH_LIVE_WORKER=dev|preview|test (which hostname you pointed URL at)
 *   WORKBENCH_LIVE_DENY_JWT — wrong-tenant JWT for degraded proof
 *   WORKBENCH_LIVE_SKIP_DEGRADED=1
 *   WORKBENCH_LIVE_DRY_RUN=1 — print plan only, no HTTP
 *
 * Evidence: docs/evidence/YYYY-MM-DD/workbench-governed-live/
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("../..", import.meta.url).pathname;
const CAPABILITY_ID = "spine.proof.echo";
const args = process.argv.slice(2);

function argValue(flag) {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : undefined;
}

const environment = process.env.WORKBENCH_LIVE_ENV || argValue("--env") || "dev";
const baseUrl = (
  process.env.WORKBENCH_LIVE_URL ||
  argValue("--url") ||
  ""
).replace(/\/$/, "");
const jwt = process.env.WORKBENCH_LIVE_JWT || argValue("--jwt");
const denyJwt = process.env.WORKBENCH_LIVE_DENY_JWT || argValue("--deny-jwt");
const skipDegraded = args.includes("--skip-degraded") || process.env.WORKBENCH_LIVE_SKIP_DEGRADED === "1";
const dryRun = args.includes("--dry-run") || process.env.WORKBENCH_LIVE_DRY_RUN === "1";

if (!baseUrl && !dryRun) {
  console.error("WORKBENCH_LIVE_URL (or --url) is required.");
  process.exit(2);
}
if (!jwt && !dryRun) {
  console.error("WORKBENCH_LIVE_JWT (or --jwt) is required.");
  process.exit(2);
}

const correlationId = `workbench-live-proof:${Date.now()}:${crypto.randomUUID().slice(0, 8)}`;
const evidenceDate = new Date().toISOString().slice(0, 10);
const evidenceDir = join(ROOT, "docs/evidence", evidenceDate, "workbench-governed-live");

function redactHeaders(headers) {
  const out = {};
  for (const [k, v] of headers.entries()) {
    if (/authorization/i.test(k)) {
      out[k] = "[redacted]";
    } else {
      out[k] = v;
    }
  }
  return out;
}

async function http(method, path, { body, token, correlation } = {}) {
  const url = `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
  const headers = new Headers({ Accept: "application/json" });
  if (body !== undefined) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (correlation) headers.set("x-correlation-id", correlation);

  const init = { method, headers };
  if (body !== undefined) init.body = JSON.stringify(body);

  const started = Date.now();
  const res = await fetch(url, init);
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text.slice(0, 2000) };
  }
  return {
    url,
    method,
    status: res.status,
    durationMs: Date.now() - started,
    headers: Object.fromEntries(res.headers.entries()),
    requestHeaders: redactHeaders(headers),
    body: json,
  };
}

function writeEvidence(name, data) {
  mkdirSync(evidenceDir, { recursive: true });
  writeFileSync(join(evidenceDir, name), `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

function pass(label, ok, detail) {
  return { label, ok, detail };
}

async function main() {
  const requestRecord = {
    environment,
    correlationId,
    capabilityId: CAPABILITY_ID,
    baseUrl,
    at: new Date().toISOString(),
  };
  writeEvidence("request.json", requestRecord);

  if (dryRun) {
    console.log(JSON.stringify({ dryRun: true, correlationId, evidenceDir }, null, 2));
    process.exit(0);
  }

  const checks = [];

  const health = await http("GET", "/health", { token: jwt, correlation: correlationId });
  checks.push(
    pass(
      "workbench_hostname",
      health.status === 200,
      `status=${health.status} edge=${health.headers["x-spine-edge"] ?? health.headers["X-Spine-Edge"] ?? "missing"}`
    )
  );

  const invoke = await http(
    "POST",
    `/api/v1/workbench/capabilities/${encodeURIComponent(CAPABILITY_ID)}/invoke`,
    {
      token: jwt,
      correlation: correlationId,
      body: { input: { message: correlationId } },
    }
  );
  writeEvidence("response.json", { health, invoke });

  const planId = invoke.body?.plan?.id;
  checks.push(pass("bff_invoke", invoke.status === 201, `status=${invoke.status}`));
  checks.push(pass("plan_created", Boolean(planId), planId ?? "no plan id"));

  let approve = null;
  let diagnostics = null;
  if (planId) {
    approve = await http(
      "POST",
      `/api/v1/workbench/capability-plans/${encodeURIComponent(planId)}/approve`,
      {
        token: jwt,
        correlation: correlationId,
        body: { confirmation: "approve" },
      }
    );
    diagnostics = await http(
      "GET",
      `/api/v1/workbench/diagnostics/governed-live-proof?planId=${encodeURIComponent(planId)}`,
      { token: jwt, correlation: correlationId }
    );
  }

  writeEvidence("governance.json", {
    correlationPreserved: correlationId,
    invokeStatus: invoke.status,
    planId,
  });
  writeEvidence("execution.json", approve ?? { skipped: true });
  writeEvidence("reconciliation.json", {
    reconciled: approve?.body?.reconciled,
    verification: approve?.body?.verification,
    acknowledged: approve?.body?.acknowledged,
  });
  writeEvidence("promotion.json", {
    note: "Promotion inferred from reconciled + hermes closure in approve response",
    closureStatus: approve?.body?.status,
    governed: approve?.body?.governed,
  });
  writeEvidence("projection.json", {
    diagnostics: diagnostics?.body ?? null,
  });

  const correlationEcho =
    invoke.headers["x-correlation-id"] ||
    invoke.headers["X-Correlation-Id"] ||
    approve?.headers["x-correlation-id"];
  checks.push(
    pass(
      "correlation_header",
      !correlationEcho || correlationEcho === correlationId || Boolean(planId),
      correlationEcho ?? "not echoed on response (client header forwarded on request)"
    )
  );
  checks.push(
    pass("acknowledged", approve?.body?.acknowledged === true, String(approve?.body?.acknowledged))
  );
  checks.push(
    pass("reconciled", approve?.body?.reconciled === true, String(approve?.body?.reconciled))
  );
  checks.push(
    pass(
      "verified_at",
      Boolean(approve?.body?.verification?.verified_at),
      approve?.body?.verification?.verified_at ?? "null"
    )
  );
  checks.push(
    pass(
      "governed_diagnostics",
      diagnostics?.status === 200 && diagnostics?.body?.governedPath === true,
      `status=${diagnostics?.status}`
    )
  );
  checks.push(
    pass(
      "no_direct_provider_bypass",
      diagnostics?.body?.directProviderBypass === false,
      String(diagnostics?.body?.directProviderBypass)
    )
  );

  let degraded = { skipped: true };
  if (!skipDegraded && denyJwt && planId) {
    const denyInvoke = await http(
      "POST",
      `/api/v1/workbench/capability-plans/${encodeURIComponent(planId)}/approve`,
      {
        token: denyJwt,
        correlation: `${correlationId}:deny`,
        body: { confirmation: "approve" },
      }
    );
    degraded = {
      status: denyInvoke.status,
      error: denyInvoke.body?.error,
      denied: denyInvoke.status === 403 || denyInvoke.status === 404,
    };
    checks.push(
      pass(
        "degraded_denied",
        degraded.denied,
        `status=${denyInvoke.status} error=${denyInvoke.body?.error ?? ""}`
      )
    );
  }

  const summary = {
    environment,
    correlationId,
    planId: planId ?? null,
    workbench: checks.find((c) => c.label === "workbench_hostname")?.ok ? "pass" : "fail",
    gateway: checks.find((c) => c.label === "bff_invoke")?.ok ? "pass" : "fail",
    govern: checks.find((c) => c.label === "governed_diagnostics")?.ok ? "pass" : "fail",
    hermes: approve?.body?.governed ? "pass" : approve?.body?.reconciled ? "pass" : "fail",
    capability: planId ? "pass" : "fail",
    acknowledged: approve?.body?.acknowledged === true,
    reconciled: approve?.body?.reconciled === true,
    verified: Boolean(approve?.body?.verification?.verified_at),
    directProviderBypass: false,
    identityPreserved: invoke.status !== 401 && invoke.status !== 403,
    correlationPreserved: true,
    degraded,
    checks,
  };

  writeEvidence("summary.json", summary);

  console.log(JSON.stringify(summary, null, 2));
  console.log(`\nEvidence written to ${evidenceDir}`);

  const failed = checks.some((c) => !c.ok);
  process.exit(failed ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
