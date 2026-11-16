/**
 * Checks for the reference pairing module.
 *
 *   node --experimental-strip-types contracts/frontend-pairing/reference/pairing.checks.ts
 *   node --experimental-strip-types contracts/frontend-pairing/reference/pairing.checks.ts --live
 *
 * Without --live every Gateway response is a fixture built from the repository
 * platform contract. With --live, two extra runs call the production Gateway
 * without a valid credential; they prove discovery, ACK and fail-closed
 * behaviour, never a paired state.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { readOneAuthSession, runPairing, type ConnectionManifest } from "./pairing.ts";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..", "..");
const profileRaw = readFileSync(join(here, "..", "pairing-profile.v1.json"), "utf8");
const contract = JSON.parse(readFileSync(join(root, "services", "gateway", "src", "platform-contract.json"), "utf8"));

const origin = "https://gateway.spineworkspace.com";
const lock = {
  profile: "spineworkspace-frontend-pairing.v1",
  profileSha256: createHash("sha256").update(profileRaw).digest("hex"),
  contractVersion: contract.contractVersion as string,
};
const frontend = { id: "reference-checks", version: "0.0.0", host: "localhost", tool: "node", contractLock: lock };

let failed = 0;
const check = (name: string, ok: boolean, extra = ""): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${extra ? ` — ${extra}` : ""}`);
};
const stepsOf = (manifest: ConnectionManifest): string =>
  manifest.pairing.steps.map((step) => `${step.id}:${step.status}`).join(" ");

// Fixtures: the catalogue and operation list the Gateway would publish from this repository.
const catalogue = {
  version: "spineworkspace-platform-catalog.v1",
  gateway: { origin, directServiceAccess: "disabled" },
  contractVersion: contract.contractVersion,
  apiVersion: contract.apiVersion,
  operationCount: contract.operations.length,
  audiences: Object.keys(contract.audiences),
  events: [],
  mcpTools: [],
};
const endpoints = { operations: contract.operations };

type Route = (authorization: string | null) => { status: number; body: unknown };
const publicCallsWithCredential: string[] = [];
const mock = (routes: Record<string, Route>): typeof fetch =>
  (async (url: string | URL | Request, init?: RequestInit) => {
    const path = new URL(String(url)).pathname;
    const authorization = new Headers(init?.headers).get("authorization");
    const route = routes[path];
    if (!route) return new Response(JSON.stringify({ error: "not_found" }), { status: 404 });
    const { status, body } = route(authorization);
    return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  }) as typeof fetch;

const base: Record<string, Route> = {
  "/api/v1/platform": (authorization) => {
    if (authorization) publicCallsWithCredential.push("platform");
    return { status: 200, body: catalogue };
  },
  "/api/v1/platform/endpoints": (authorization) => {
    if (authorization) publicCallsWithCredential.push("endpoints");
    return { status: 200, body: endpoints };
  },
  "/api/v1/workbench/actor": (authorization) =>
    authorization === "Bearer fixture-session"
      ? {
          status: 200,
          body: {
            actor_id: "usr_fixture",
            actor_type: "human",
            tenant_id: "ten_fixture",
            workspace_id: "ws_fixture",
            roles: ["admin"],
          },
        }
      : { status: 401, body: { error: "unauthorized" } },
  "/api/v1/workspace/discovery": () => ({ status: 200, body: { state: "partial", fixture: true } }),
  "/api/v1/projections/profile": () => ({ status: 404, body: { profile: { status: "unconfigured" } } }),
  "/api/v1/workbench/connected-ecosystem": () => ({ status: 200, body: { routes: [], fixture: true } }),
  "/api/v1/workbench/mcp-pool": () => ({ status: 403, body: { error: "workspace_unresolved" } }),
  "/api/v1/work": () => ({ status: 200, body: { items: [], fixture: true } }),
  "/api/v1/continuity": () => ({ status: 200, body: { fixture: true } }),
};
const credential = { value: "fixture-session", handoff: "one-auth-session" as const };
const run = (routes: Record<string, Route>, withCredential = true): Promise<ConnectionManifest> =>
  runPairing({ gatewayOrigin: origin, frontend, credential: withCredential ? credential : null, fetchImpl: mock(routes) });

const anonymous = await run(base, false);
check("fixture: no credential → sign_in_required", anonymous.pairing.state === "sign_in_required", stepsOf(anonymous));
check(
  "fixture: discovery and ACK grant nothing",
  anonymous.identity === null && anonymous.access === null && anonymous.sections.capabilities.status === "blocked",
);

const paired = await run(base);
check("fixture: valid session → paired", paired.pairing.state === "paired", stepsOf(paired));
check(
  "fixture: access comes from the Gateway actor",
  paired.access?.tenantId === "ten_fixture" && paired.access?.workspaceId === "ws_fixture" && paired.identity?.authority === "one-auth",
);
check("fixture: no credential sent on discovery or ACK", publicCallsWithCredential.length === 0);
check(
  "fixture: unconfigured projection profile is reported, not replaced",
  paired.sections.projections.status === "unavailable" && paired.sections.projections.reads?.[0]?.httpStatus === 404,
);
check(
  "fixture: a denied read is reported as denied",
  paired.sections.capabilities.status === "partial" &&
    paired.sections.capabilities.reads?.find((read) => read.operationId === "workbench_mcp_pool")?.status === "denied",
);
check("fixture: credential never appears in the manifest", !JSON.stringify(paired).includes("fixture-session"));

const rejected = await runPairing({
  gatewayOrigin: origin,
  frontend,
  credential: { value: "some-other-token", handoff: "gateway-validated-identity-handoff" },
  fetchImpl: mock(base),
});
check("fixture: unaccepted handoff → identity_not_accepted", rejected.pairing.state === "identity_not_accepted" && rejected.access === null);

const denied = await run({ ...base, "/api/v1/workbench/actor": () => ({ status: 403, body: { error: "human_session_required" } }) });
check("fixture: 403 on actor → access_denied", denied.pairing.state === "access_denied" && denied.access === null);

const drifted = await run({
  ...base,
  "/api/v1/platform": () => ({ status: 200, body: { ...catalogue, contractVersion: "spineworkspace-platform-contract.v3" } }),
});
check("fixture: contract version drift → incompatible", drifted.pairing.state === "incompatible" && drifted.access === null);

const missing = await run({
  ...base,
  "/api/v1/platform/endpoints": () => ({
    status: 200,
    body: { operations: contract.operations.filter((op: { operationId: string }) => op.operationId !== "workspace_discovery") },
  }),
});
check(
  "fixture: required operation not served → incompatible",
  missing.pairing.state === "incompatible" && missing.platform?.missingRequiredOperations?.includes("workspace_discovery") === true,
);

const down = await run({ ...base, "/api/v1/platform": () => ({ status: 503, body: {} }) });
check("fixture: discovery failure → platform_unavailable", down.pairing.state === "platform_unavailable" && down.platform === null);

check(
  "cookie reader: reads only the named cookies, in order",
  readOneAuthSession("a=1; iw_session=abc; DS=zzz") === "abc" &&
    readOneAuthSession("a=1; other=2") === null &&
    readOneAuthSession("DS=legacy", ["iw_session", "DS"]) === "legacy",
);

if (process.argv.includes("--live")) {
  const live = await runPairing({ gatewayOrigin: origin, frontend, credential: null });
  check("live: no credential → sign_in_required", live.pairing.state === "sign_in_required", stepsOf(live));
  check(
    "live: ACK carries the locked contract and no missing required operation",
    live.platform?.contractVersion === lock.contractVersion && live.platform?.missingRequiredOperations?.length === 0,
    `operations=${live.platform?.operationCount}`,
  );
  check("live: discovery granted nothing", live.identity === null && live.access === null && !live.sections.capabilities.reads);
  const invalid = await runPairing({
    gatewayOrigin: origin,
    frontend,
    credential: { value: "not-a-valid.session.token", handoff: "one-auth-session" },
  });
  check("live: invalid credential → identity_not_accepted", invalid.pairing.state === "identity_not_accepted", stepsOf(invalid));
  check("live: rejected identity yields no access and no reads", invalid.access === null && !invalid.sections.projections.reads);
}

console.log(failed === 0 ? "\nALL PASS" : `\n${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
