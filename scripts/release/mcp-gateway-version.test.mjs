import assert from "node:assert/strict";
import test from "node:test";
import {
  assertMcpGatewaySourceBindings,
  assertMcpGatewayBindings,
  assertMcpGatewayDomain,
  assertMcpGatewayProductionResources,
} from "./mcp-gateway-version.mjs";

const NEON_AUTH_URL = "https://ep-aged-tooth-awmhna1n.neonauth.c-12.us-east-1.aws.neon.tech/neondb/auth";
const DB_ID = "782ba037-7c68-4ac8-ad0a-9e7f2ceab63a";
const ACCOUNT = "3b815e3cd31a7ce892c2c65ea8873387";
const MCP_CACHE_KV_ID = "16c5d1dcbfc2460882d8b8f72ee8abc9";
const VECTORIZE_INDEX = "spineworkspace-knowledge";

function mcpConfig(overrides = {}) {
  return {
    env: {
      production: {
        name: "spineworkspace-mcp-gateway",
        routes: [{ pattern: "mcp-gateway.spineworkspace.com", custom_domain: true }],
        vars: { NEON_AUTH_URL },
        d1_databases: [{ binding: "DB", database_name: "spineworkspace-spine-cache", database_id: DB_ID }],
        kv_namespaces: [{ binding: "MCP_CACHE", id: MCP_CACHE_KV_ID }],
        services: [
          { binding: "SPINE", service: "spineworkspace-spine" },
          { binding: "CONNECTOR", service: "spineworkspace-connector" },
        ],
        vectorize: [{ binding: "VECTORIZE_INDEX", index_name: VECTORIZE_INDEX }],
        ...overrides,
      },
    },
  };
}

function gatewayConfig() {
  return {
    env: {
      prod: {
        vars: { NEON_AUTH_URL },
        d1_databases: [{ binding: "DB", database_name: "spineworkspace-spine-cache", database_id: DB_ID }],
      },
    },
  };
}

// ─── assertMcpGatewaySourceBindings ─────────────────────────────────────────

test("assertMcpGatewaySourceBindings passes when MCP and Gateway share issuer and DB", () => {
  assert.doesNotThrow(() => assertMcpGatewaySourceBindings(mcpConfig(), gatewayConfig()));
});

test("assertMcpGatewaySourceBindings normalises trailing slashes on issuer URL", () => {
  const trailingSlash = mcpConfig({ vars: { NEON_AUTH_URL: NEON_AUTH_URL + "/" } });
  assert.doesNotThrow(() => assertMcpGatewaySourceBindings(trailingSlash, gatewayConfig()));
});

for (const [label, mcp, gw] of [
  ["missing MCP auth URL", mcpConfig({ vars: {} }), gatewayConfig()],
  ["missing gateway auth URL", mcpConfig(), { env: { prod: { vars: {}, d1_databases: [{ binding: "DB", database_id: DB_ID }] } } }],
  ["mismatched auth URL", mcpConfig({ vars: { NEON_AUTH_URL: "https://other.example.com/auth" } }), gatewayConfig()],
  ["missing MCP DB", mcpConfig({ d1_databases: [] }), gatewayConfig()],
  ["missing gateway DB", mcpConfig(), { env: { prod: { vars: { NEON_AUTH_URL }, d1_databases: [] } } }],
  ["mismatched DB ID", mcpConfig({ d1_databases: [{ binding: "DB", database_id: "00000000-0000-0000-0000-000000000000" }] }), gatewayConfig()],
]) {
  test(`assertMcpGatewaySourceBindings rejects: ${label}`, () => {
    assert.throws(() => assertMcpGatewaySourceBindings(mcp, gw), /MCP gateway source membership store or Neon issuer/);
  });
}

// ─── assertMcpGatewayBindings ────────────────────────────────────────────────

function liveVersion(overrides = {}) {
  return {
    resources: {
      bindings: [
        { name: "NEON_AUTH_URL", type: "plain_text", text: NEON_AUTH_URL },
        { name: "DB", type: "d1", database_id: DB_ID },
        ...((overrides.extraBindings) || []),
      ],
    },
  };
}

test("assertMcpGatewayBindings passes for a version with correct bindings", () => {
  assert.doesNotThrow(() => assertMcpGatewayBindings(liveVersion(), mcpConfig(), gatewayConfig()));
});

test("assertMcpGatewayBindings accepts DB binding using id field instead of database_id", () => {
  const version = {
    resources: {
      bindings: [
        { name: "NEON_AUTH_URL", type: "plain_text", text: NEON_AUTH_URL },
        { name: "DB", type: "d1", id: DB_ID },
      ],
    },
  };
  assert.doesNotThrow(() => assertMcpGatewayBindings(version, mcpConfig(), gatewayConfig()));
});

for (const [label, version] of [
  ["undefined version", undefined],
  ["no bindings", {}],
  ["empty bindings", { resources: { bindings: [] } }],
  ["NEON_AUTH_URL as secret_text", { resources: { bindings: [{ name: "NEON_AUTH_URL", type: "secret_text" }, { name: "DB", type: "d1", database_id: DB_ID }] } }],
  ["wrong NEON_AUTH_URL value", { resources: { bindings: [{ name: "NEON_AUTH_URL", type: "plain_text", text: "https://other.example.com" }, { name: "DB", type: "d1", database_id: DB_ID }] } }],
  ["missing DB", { resources: { bindings: [{ name: "NEON_AUTH_URL", type: "plain_text", text: NEON_AUTH_URL }] } }],
  ["wrong DB type", { resources: { bindings: [{ name: "NEON_AUTH_URL", type: "plain_text", text: NEON_AUTH_URL }, { name: "DB", type: "kv_namespace", id: DB_ID }] } }],
  ["wrong DB ID", { resources: { bindings: [{ name: "NEON_AUTH_URL", type: "plain_text", text: NEON_AUTH_URL }, { name: "DB", type: "d1", database_id: "00000000-0000-0000-0000-000000000000" }] } }],
]) {
  test(`assertMcpGatewayBindings rejects: ${label}`, () => {
    assert.throws(() => assertMcpGatewayBindings(version, mcpConfig(), gatewayConfig()));
  });
}

// ─── assertMcpGatewayDomain ──────────────────────────────────────────────────

function liveDomain() {
  return [{
    hostname: "mcp-gateway.spineworkspace.com",
    service: "spineworkspace-mcp-gateway",
    environment: "production",
    enabled: true,
    previews_enabled: false,
  }];
}

test("assertMcpGatewayDomain passes for the verified live domain", () => {
  assert.doesNotThrow(() => assertMcpGatewayDomain(liveDomain(), mcpConfig()));
});

for (const [label, domains, cfg] of [
  ["wrong worker name in config", liveDomain(), mcpConfig({ name: "spineworkspace-mcp-gateway-other" })],
  ["no routes in config", liveDomain(), { env: { production: { name: "spineworkspace-mcp-gateway", routes: [] } } }],
  ["wrong hostname in config", liveDomain(), { env: { production: { name: "spineworkspace-mcp-gateway", routes: [{ pattern: "other.spineworkspace.com", custom_domain: true }] } } }],
  ["non-custom-domain route", liveDomain(), { env: { production: { name: "spineworkspace-mcp-gateway", routes: [{ pattern: "mcp-gateway.spineworkspace.com", custom_domain: false }] } } }],
  ["domain absent from Cloudflare", [], mcpConfig()],
  ["domain owned by wrong service", [{ ...liveDomain()[0], service: "other-worker" }], mcpConfig()],
  ["domain in wrong environment", [{ ...liveDomain()[0], environment: "staging" }], mcpConfig()],
  ["domain not enabled", [{ ...liveDomain()[0], enabled: false }], mcpConfig()],
  ["domain has previews enabled", [{ ...liveDomain()[0], previews_enabled: true }], mcpConfig()],
]) {
  test(`assertMcpGatewayDomain rejects: ${label}`, () => {
    assert.throws(() => assertMcpGatewayDomain(domains, cfg));
  });
}

// ─── assertMcpGatewayProductionResources ─────────────────────────────────────

function makeRequest(responses = {}) {
  return async (method, path) => {
    for (const [pattern, result] of Object.entries(responses)) {
      if (path.includes(pattern)) {
        if (result instanceof Error) throw result;
        return result;
      }
    }
    throw new Error(`Unexpected request: ${method} ${path}`);
  };
}

test("assertMcpGatewayProductionResources passes when all resources exist", async () => {
  const request = makeRequest({
    [`/storage/kv/namespaces/${MCP_CACHE_KV_ID}`]: { id: MCP_CACHE_KV_ID, title: "spineworkspace-cache" },
    "/workers/scripts": [
      { id: "spineworkspace-spine" },
      { id: "spineworkspace-connector" },
    ],
    [`/vectorize/v2/indexes/${VECTORIZE_INDEX}`]: { name: VECTORIZE_INDEX },
  });
  await assert.doesNotReject(() => assertMcpGatewayProductionResources(mcpConfig(), ACCOUNT, request));
});

test("assertMcpGatewayProductionResources passes with no optional resources configured", async () => {
  const cfg = mcpConfig({ kv_namespaces: [], services: [], vectorize: [], ai_search: [] });
  const request = makeRequest({});
  await assert.doesNotReject(() => assertMcpGatewayProductionResources(cfg, ACCOUNT, request));
});

test("assertMcpGatewayProductionResources rejects a missing production env", async () => {
  await assert.rejects(
    () => assertMcpGatewayProductionResources({}, ACCOUNT, makeRequest({})),
    /production environment not found/
  );
});

test("assertMcpGatewayProductionResources rejects missing KV namespace and names the binding", async () => {
  const request = makeRequest({
    [`/storage/kv/namespaces/${MCP_CACHE_KV_ID}`]: new Error("Cloudflare route operation failed (HTTP 404)"),
  });
  await assert.rejects(
    () => assertMcpGatewayProductionResources(mcpConfig(), ACCOUNT, request),
    /MCP_CACHE.*not found/
  );
});

test("assertMcpGatewayProductionResources rejects missing Worker service and names the binding", async () => {
  const request = makeRequest({
    [`/storage/kv/namespaces/${MCP_CACHE_KV_ID}`]: { id: MCP_CACHE_KV_ID },
    "/workers/scripts": [{ id: "spineworkspace-spine" }], // spineworkspace-connector is absent
  });
  await assert.rejects(
    () => assertMcpGatewayProductionResources(mcpConfig(), ACCOUNT, request),
    /CONNECTOR.*spineworkspace-connector/
  );
});

test("assertMcpGatewayProductionResources rejects missing Vectorize index and names the binding", async () => {
  const request = makeRequest({
    [`/storage/kv/namespaces/${MCP_CACHE_KV_ID}`]: { id: MCP_CACHE_KV_ID },
    "/workers/scripts": [{ id: "spineworkspace-spine" }, { id: "spineworkspace-connector" }],
    [`/vectorize/v2/indexes/${VECTORIZE_INDEX}`]: new Error("Cloudflare route operation failed (HTTP 404)"),
  });
  await assert.rejects(
    () => assertMcpGatewayProductionResources(mcpConfig(), ACCOUNT, request),
    /VECTORIZE_INDEX.*spineworkspace-knowledge.*not found/
  );
});

test("assertMcpGatewayProductionResources rejects missing AI Search instance and names the binding", async () => {
  const cfgWithAiSearch = mcpConfig({ ai_search: [{ binding: "AI_SEARCH", instance_name: "spineworkspace-knowledge" }] });
  const request = makeRequest({
    [`/storage/kv/namespaces/${MCP_CACHE_KV_ID}`]: { id: MCP_CACHE_KV_ID },
    "/workers/scripts": [{ id: "spineworkspace-spine" }, { id: "spineworkspace-connector" }],
    [`/vectorize/v2/indexes/${VECTORIZE_INDEX}`]: { name: VECTORIZE_INDEX },
    "/ai-search/instances": [], // no instances exist
  });
  await assert.rejects(
    () => assertMcpGatewayProductionResources(cfgWithAiSearch, ACCOUNT, request),
    /AI_SEARCH.*spineworkspace-knowledge/
  );
});

test("assertMcpGatewayProductionResources is fail-closed on KV API error", async () => {
  const request = makeRequest({
    [`/storage/kv/namespaces/${MCP_CACHE_KV_ID}`]: new Error("Cloudflare route operation failed (HTTP 500)"),
  });
  await assert.rejects(
    () => assertMcpGatewayProductionResources(mcpConfig(), ACCOUNT, request),
    /MCP_CACHE/
  );
});

test("assertMcpGatewayProductionResources is fail-closed on workers list API error", async () => {
  const request = makeRequest({
    [`/storage/kv/namespaces/${MCP_CACHE_KV_ID}`]: { id: MCP_CACHE_KV_ID },
    "/workers/scripts": new Error("Cloudflare route operation failed (HTTP 403)"),
  });
  await assert.rejects(
    () => assertMcpGatewayProductionResources(mcpConfig(), ACCOUNT, request),
    /Cannot list production Workers/
  );
});

// ─── Production config integrity (offline; no API calls) ────────────────────

test("MCP gateway production config references the verified live KV namespace", async () => {
  const { experimental_readRawConfig } = await import("wrangler");
  const cfg = experimental_readRawConfig({ config: "services/mcp-gateway/wrangler.toml" }).rawConfig;
  const prod = cfg.env.production;
  const mcp = prod.kv_namespaces?.find(kv => kv.binding === "MCP_CACHE");
  assert.ok(mcp, "MCP_CACHE binding absent from production config");
  assert.equal(mcp.id, MCP_CACHE_KV_ID,
    "MCP_CACHE KV id must be spineworkspace-cache (16c5d...); update to match verified live resource");
});

test("MCP gateway production config SPINE service is the live spineworkspace-spine worker", async () => {
  const { experimental_readRawConfig } = await import("wrangler");
  const cfg = experimental_readRawConfig({ config: "services/mcp-gateway/wrangler.toml" }).rawConfig;
  const spine = cfg.env.production.services?.find(s => s.binding === "SPINE");
  assert.ok(spine, "SPINE service binding absent from production config");
  assert.equal(spine.service, "spineworkspace-spine",
    "SPINE must target spineworkspace-spine (confirmed live); spineworkspace-spine-prod does not exist");
});

test("MCP gateway production config has no AI_SEARCH binding (no instances provisioned)", async () => {
  const { experimental_readRawConfig } = await import("wrangler");
  const cfg = experimental_readRawConfig({ config: "services/mcp-gateway/wrangler.toml" }).rawConfig;
  const aiSearch = cfg.env.production.ai_search;
  assert.ok(
    !aiSearch || aiSearch.length === 0,
    "AI_SEARCH binding present in production but no AutoRAG instances exist (total_count=0 confirmed)"
  );
});

test("assertMcpGatewayProductionResources uses the exact AI Search instance ID endpoint", async () => {
  const cfg = mcpConfig({ kv_namespaces: [], services: [], vectorize: [],
    ai_search: [{ binding: "AI_SEARCH", instance_name: "existing-instance" }] });
  const calls = [];
  await assertMcpGatewayProductionResources(cfg, ACCOUNT, async (method, path) => {
    calls.push([method, path]);
    assert.equal(path, `/accounts/${ACCOUNT}/ai-search/instances/existing-instance`);
    return { id: "existing-instance" };
  });
  assert.deepEqual(calls, [["GET", `/accounts/${ACCOUNT}/ai-search/instances/existing-instance`]]);
});

for (const [kind, overrides, field, identity, pathSuffix] of [
  ["KV", { kv_namespaces: [{ binding: "MCP_CACHE", id: MCP_CACHE_KV_ID }] }, "id", MCP_CACHE_KV_ID,
    `/storage/kv/namespaces/${MCP_CACHE_KV_ID}`],
  ["Vectorize", { vectorize: [{ binding: "VECTORIZE_INDEX", index_name: VECTORIZE_INDEX }] }, "name", VECTORIZE_INDEX,
    `/vectorize/v2/indexes/${VECTORIZE_INDEX}`],
  ["AI_SEARCH", { ai_search: [{ binding: "AI_SEARCH", instance_name: "existing-instance" }] }, "id", "existing-instance",
    "/ai-search/instances/existing-instance"],
]) {
  const cfg = mcpConfig({ kv_namespaces: [], services: [], vectorize: [], ai_search: [], ...overrides });
  for (const [label, result] of [["null", null], ["missing identity", {}], ["wrong identity", { [field]: "wrong-resource" }], ["list instead of resource", [{ [field]: identity }]]]) {
    test(`assertMcpGatewayProductionResources rejects ${kind} ${label}`, async () => {
      await assert.rejects(
        () => assertMcpGatewayProductionResources(cfg, ACCOUNT, async (method, path) => {
          assert.equal(method, "GET");
          assert.equal(path, `/accounts/${ACCOUNT}${pathSuffix}`);
          return result;
        }),
        new RegExp(`${kind}.*missing or mismatched`),
      );
    });
  }
  test(`assertMcpGatewayProductionResources rejects ${kind} API errors`, async () => {
    await assert.rejects(
      () => assertMcpGatewayProductionResources(cfg, ACCOUNT, async () => { throw new Error("HTTP 403"); }),
      /not found: HTTP 403/,
    );
  });
}

for (const [label, scripts] of [["null", null], ["object", {}], ["missing identity", [null, {}]]]) {
  test(`assertMcpGatewayProductionResources rejects Workers ${label} response`, async () => {
    const cfg = mcpConfig({ kv_namespaces: [], vectorize: [], ai_search: [] });
    await assert.rejects(
      () => assertMcpGatewayProductionResources(cfg, ACCOUNT, async () => scripts),
      /invalid response|missing Worker/,
    );
  });
}
