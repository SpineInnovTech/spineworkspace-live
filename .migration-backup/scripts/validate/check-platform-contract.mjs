#!/usr/bin/env node
/**
 * Platform contract drift check.
 *
 * The published Platform contract is `services/gateway/src/platform-contract.json`.
 * Everything else — the five discovery responses, the OpenAPI document, the SDK
 * bindings, the docs — is derived from it. This script is the gate that keeps
 * that true. It fails the build when:
 *
 *   1. the registry is malformed (missing contract fields, duplicate operation
 *      ids, duplicate method+path pairs, dangling schema references);
 *   2. a documented operation has no verified Gateway handler;
 *   3. a pre-auth (public) route exists that is neither documented nor
 *      explicitly classified as internal;
 *   4. the SDK calls a route the contract does not publish, or an operation
 *      claims an SDK binding the SDK does not implement;
 *   5. the public projection leaks internal topology (Worker names, bindings,
 *      database endpoints, credentials);
 *   6. the operation reference doc does not cover every published operation.
 *
 * Run: node scripts/validate/check-platform-contract.mjs
 */

import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const CONTRACT_PATH = "services/gateway/src/platform-contract.json";

const failures = [];
const notes = [];

function fail(check, message) {
  failures.push({ check, message });
}

function read(relativePath) {
  const absolute = join(ROOT, relativePath);
  if (!existsSync(absolute)) {
    fail("files", `missing required file: ${relativePath}`);
    return "";
  }
  return readFileSync(absolute, "utf8");
}

// ─── Path matching ───────────────────────────────────────────────────────────

/** `{id}`, `:id`, `([^/]+)` and `*` all become a single wildcard segment. */
function normalizePath(value) {
  return value
    .replace(/\\\//g, "/")
    .replace(/\$\{[^}]*\}/g, "*")
    .replace(/\{[^}]+\}/g, "*")
    .replace(/:[A-Za-z_][A-Za-z0-9_]*/g, "*")
    .replace(/\([^)]*\)/g, "*")
    .replace(/^\^/, "")
    .replace(/\$$/, "")
    .replace(/\/+$/, "");
}

function segments(value) {
  return normalizePath(value).split("/").filter(Boolean);
}

function matchesPattern(pattern, path) {
  const a = segments(pattern);
  const b = segments(path);
  if (a.length !== b.length) return false;
  return a.every((segment, index) => segment === "*" || segment === b[index]);
}

function matchesPrefix(pattern, path) {
  const a = segments(pattern);
  const b = segments(path);
  if (a.length > b.length) return false;
  return a.every((segment, index) => segment === "*" || segment === b[index]);
}

// ─── Handler discovery ──────────────────────────────────────────────────────

const HANDLER_SOURCES = [
  { file: "services/gateway/src/index.ts" },
  { file: "services/gateway/src/platform-catalog.ts" },
  { file: "services/gateway/src/integrations.ts", prefix: "/api/v1/integrations" },
  { file: "services/gateway/src/workspace-spine.ts", prefix: "/api/v1/workspace" },
  { file: "services/gateway/src/host-execution.ts", prefix: "/api/v1/handoff" },
  { file: "services/gateway/src/workbench-capabilities.ts" },
  { file: "services/gateway/src/connected-ecosystem.ts" },
  { file: "services/workflow/src/index.ts" },
];

function collectHandlers() {
  const exact = [];
  const prefixes = [];

  for (const source of HANDLER_SOURCES) {
    const text = read(source.file);
    if (!text) continue;
    const withPrefix = (value) =>
      source.prefix ? `${source.prefix}${value === "/" ? "" : value}` : value;

    // `path === "/x"`, `url.pathname === "/x"`, `rewrittenPath === "/x"`
    for (const match of text.matchAll(/(?:path|pathname|rewrittenPath)\s*===\s*"([^"]+)"/g)) {
      exact.push(withPrefix(match[1]));
    }

    // `path.startsWith("/x")`
    for (const match of text.matchAll(
      /(?:path|pathname|rewrittenPath)\.startsWith\(\s*"([^"]+)"/g
    )) {
      prefixes.push(withPrefix(match[1]));
    }

    // `path.match(/^\/x\/([^/]+)\/y$/)`
    for (const match of text.matchAll(
      /(?:path|pathname|rewrittenPath)\.match\(\s*\/\^([^/]*?)\/\s*\)/g
    )) {
      exact.push(withPrefix(`/${match[1]}`));
    }

    // The ROUTES prefix table: `["/api/v1/x", "TARGET"]`
    for (const match of text.matchAll(/\[\s*"(\/[^"]+)"\s*,\s*"[A-Z_]+"\s*\]/g)) {
      prefixes.push(match[1]);
    }

    // Discovery path sets: `"/api/v1/platform",` inside a Set literal
    for (const match of text.matchAll(/^\s*"(\/api\/v1\/[^"]+)",\s*$/gm)) {
      exact.push(match[1]);
    }
  }

  return { exact, prefixes };
}

function hasHandler(handlers, path) {
  if (handlers.exact.some((pattern) => matchesPattern(pattern, path))) return true;
  if (handlers.prefixes.some((pattern) => matchesPrefix(pattern, path))) return true;
  return false;
}

// ─── Pre-auth surface classification ────────────────────────────────────────

/**
 * Every route literal reachable before the Gateway auth gate. A route here is
 * either published in the contract or classified internal with a reason. The
 * check fails on an unclassified route, and also on a stale entry, so this list
 * cannot rot.
 */
const INTERNAL_PRE_AUTH_ROUTES = {
  "/": "marketing landing redirect",
  "/.well-known/ai-plugin.json": "AI plugin manifest for external assistants",
  "/.well-known/jwks.json": "OAuth signing keys",
  "/.well-known/oauth-authorization-server": "OAuth authorization server metadata",
  "/.well-known/oauth-protected-resource": "OAuth protected resource metadata",
  "/.well-known/openid-configuration": "OIDC discovery document",
  "/api/auth/login": "legacy auth alias",
  "/api/auth/login/": "legacy auth alias",
  "/api/auth/me": "legacy auth alias",
  "/api/auth/register": "legacy auth alias",
  "/api/auth/register/": "legacy auth alias",
  "/api/v1/auth/login": "auth lifecycle, pre-session by definition",
  "/api/v1/auth/login/": "auth lifecycle, pre-session by definition",
  "/api/v1/auth/signup": "auth lifecycle, pre-session by definition",
  "/api/v1/auth/signup/": "auth lifecycle, pre-session by definition",
  "/api/v1/auth/update": "auth lifecycle, pre-session by definition",
  "/api/v1/capabilities": "legacy capability alias",
  "/api/v1/capabilities/resolve": "legacy capability alias",
  "/api/v1/descope/callback": "deprecated Descope adapter callback",
  "/api/v1/descope/health": "deprecated Descope adapter health",
  "/api/v1/host-ingestion": "host ingestion seam, signature verified",
  "/api/v1/integrations/callback": "provider OAuth callback, public by design",
  "/api/v1/integrations/callback/": "provider OAuth callback, public by design",
  "/api/v1/platform/effective-config/health": "internal config boot health",
  "/api/v1/recovery/memberships": "one-time membership recovery before membership exists; Tenants verifies the offline-signed approval",
  "/api/v1/public/contact": "public marketing form",
  "/api/v1/public/newsletter": "public marketing form",
  "/config/mcp-server": "MCP gate sub-path",
  "/connectors/chatgpt": "MCP gate sub-path",
  "/internal/v1/twin/context:fetch": "internal machine seam, assertion verified",
  "/invoke": "MCP gate sub-path",
  "/mcp": "MCP gate sub-path",
  "/metrics/signals": "metrics scrape surface",
  "/pricing": "marketing page",
  "/pricing/": "marketing page",
  "/sessions": "MCP gate sub-path",
  "/tools": "MCP gate sub-path",
};

function collectPreAuthRoutes() {
  const text = read("services/gateway/src/index.ts");
  if (!text) return [];
  const lines = text.split("\n");
  const start = lines.findIndex((line) => line.includes("async fetch(request: Request, env: Env"));
  if (start < 0) {
    fail("public-routes", "could not locate the Gateway fetch handler");
    return [];
  }
  // The auth gate is the first `isPublicAuthRoute` decision after the handler opens.
  const gateOffset = lines.slice(start).findIndex((line) => line.includes("isPublicAuthRoute"));
  const end = gateOffset < 0 ? lines.length : start + gateOffset;

  const routes = new Set();
  for (const line of lines.slice(start, end)) {
    for (const match of line.matchAll(/(?:path|pathname)\s*===\s*"([^"]+)"/g)) {
      routes.add(match[1]);
    }
  }
  return [...routes].sort();
}

// ─── SDK drift ──────────────────────────────────────────────────────────────

const SDK_SOURCES = [
  "packages/sdk/src/platform-client.ts",
  "packages/sdk/src/governed/session.ts",
  "packages/sdk/src/governed/work.ts",
  "packages/sdk/src/governed/twin.ts",
  "packages/sdk/src/governed/execution.ts",
  "packages/sdk/src/governed/ecosystem.ts",
  "packages/sdk/src/governed/workspace.ts",
  "packages/sdk/src/governed/integrations.ts",
  "packages/sdk/src/governed/registry.ts",
];

function collectSdkRoutes() {
  const routes = new Set();
  for (const file of SDK_SOURCES) {
    const text = read(file);
    if (!text) continue;
    // Template literals first: they may contain `${...}` with nested quotes.
    for (const match of text.matchAll(/`(\/(?:api\/v1|v1\/mcp|webhooks)\/[^`]*)`/g)) {
      routes.add(match[1]);
    }
    // Then plain string literals.
    for (const match of text.matchAll(/["'](\/(?:api\/v1|v1\/mcp|webhooks)\/[^"']*)["']/g)) {
      routes.add(match[1]);
    }
  }
  return [...routes].sort();
}

// ─── Public exposure ────────────────────────────────────────────────────────

const FORBIDDEN_PUBLIC_TOKENS = [
  "workers.dev",
  ".internal",
  "postgres://",
  "postgresql://",
  "hyperdrive",
  "HYPERDRIVE",
  "D1Database",
  "service binding",
  "NANGO_SECRET",
  "CLERK_SECRET",
  "DESCOPE_",
  "OAUTH_PRIVATE_KEY",
  "wrangler",
  "cloudflare",
  "neon.tech",
  "supabase.co",
  "r2.cloudflarestorage",
  "durable object",
  "secret",
  "password",
  "api_key",
];

function publicProjection(contract) {
  return {
    packages: contract.packages,
    services: contract.services,
    operations: contract.operations.map((operation) => {
      const { handler, stateWriter, ...clientSafeEvidence } = operation.evidence;
      return { ...operation, evidence: { ...clientSafeEvidence, handlerVerified: true } };
    }),
    events: contract.events,
    mcpTools: contract.mcpTools,
  };
}

// ─── Checks ─────────────────────────────────────────────────────────────────

const REQUIRED_OPERATION_FIELDS = [
  "operationId",
  "serviceId",
  "audience",
  "stability",
  "method",
  "path",
  "summary",
  "access",
  "request",
  "response",
  "behavior",
  "compatibility",
  "evidence",
];

function checkRegistry(contract) {
  const serviceIds = new Set(contract.services.map((service) => service.id));
  const audiences = new Set(Object.keys(contract.audiences));
  const stabilityTiers = new Set(Object.keys(contract.stabilityTiers));
  const schemaNames = new Set(Object.keys(contract.schemas));
  const schemaAllowlist = new Set(["OpenApiDocument"]);

  const seenIds = new Map();
  const seenRoutes = new Map();

  for (const operation of contract.operations) {
    const label = operation.operationId || "<missing operationId>";

    for (const field of REQUIRED_OPERATION_FIELDS) {
      if (operation[field] === undefined || operation[field] === null) {
        fail("registry", `${label}: missing required field "${field}"`);
      }
    }

    if (seenIds.has(operation.operationId)) {
      fail("duplicate-operation-id", `${label}: declared more than once`);
    }
    seenIds.set(operation.operationId, true);

    const routeKey = `${operation.method} ${operation.path}`;
    if (seenRoutes.has(routeKey)) {
      fail(
        "duplicate-route",
        `${routeKey}: claimed by both ${seenRoutes.get(routeKey)} and ${label}`
      );
    }
    seenRoutes.set(routeKey, label);

    if (!serviceIds.has(operation.serviceId)) {
      fail("registry", `${label}: unknown serviceId "${operation.serviceId}"`);
    }
    if (!audiences.has(operation.audience)) {
      fail("registry", `${label}: unknown audience "${operation.audience}"`);
    }
    if (!stabilityTiers.has(operation.stability)) {
      fail("registry", `${label}: unknown stability tier "${operation.stability}"`);
    }

    const successSchema = operation.response?.success?.schema;
    if (successSchema && !schemaNames.has(successSchema) && !schemaAllowlist.has(successSchema)) {
      fail("registry", `${label}: response schema "${successSchema}" is not defined`);
    }

    const extraSuccess = operation.response?.success?.additionalStatuses ?? [];
    if (
      !Array.isArray(extraSuccess) ||
      new Set(extraSuccess).size !== extraSuccess.length ||
      extraSuccess.some(
        (status) =>
          !Number.isInteger(status) ||
          status < 200 ||
          status > 299 ||
          status === operation.response.success.status ||
          operation.response.errors.some((error) => error.status === status)
      )
    ) {
      fail("registry", `${label}: additional success statuses must be unique 2xx responses`);
    }

    const bodyRef = operation.request?.body?.$ref;
    if (bodyRef && !schemaNames.has(bodyRef)) {
      fail("registry", `${label}: request body schema "${bodyRef}" is not defined`);
    }

    for (const error of operation.response?.errors ?? []) {
      if (typeof error.status !== "number" || !error.code) {
        fail("registry", `${label}: every error response needs a numeric status and a code`);
      }
    }

    const kind = operation.behavior?.kind;
    const isAsync = kind === "async" || kind === "stream";
    if (isAsync && !operation.async && !(kind === "stream" && operation.stream)) {
      fail("async-contract", `${label}: behavior.kind is "${kind}" but no async block is declared`);
    }
    if (!isAsync && operation.async) {
      fail("async-contract", `${label}: declares an async block but behavior.kind is "${kind}"`);
    }
    if (operation.stream) {
      const stream = operation.stream;
      if (
        kind !== "stream" ||
        stream.mediaType !== "text/event-stream" ||
        operation.response.success.contentType !== stream.mediaType ||
        !Array.isArray(stream.eventTypes) ||
        !stream.eventTypes.includes(stream.completionEvent) ||
        !stream.eventTypes.includes(stream.errorEvent) ||
        stream.completionEvent === stream.errorEvent ||
        typeof stream.disconnectBehavior !== "string" ||
        !stream.disconnectBehavior.trim()
      ) {
        fail(
          "stream-contract",
          `${label}: a direct stream needs matching media type, distinct completion/error events and disconnect limits`
        );
      }
    }
    if (operation.async) {
      const block = operation.async;
      if (!block.acceptance?.operationIdField) {
        fail("async-contract", `${label}: async.acceptance.operationIdField is required`);
      }
      if (!block.status?.path || !block.status?.operationIdParam) {
        fail("async-contract", `${label}: async.status needs a path and an operationIdParam`);
      }
      if (
        !block.cancellation ||
        typeof block.cancellation.limits !== "string" ||
        !block.cancellation.limits
      ) {
        fail(
          "async-contract",
          `${label}: async.cancellation.limits must state the cancellation limits`
        );
      }
      if (!Array.isArray(block.terminalStates) || block.terminalStates.length === 0) {
        fail(
          "async-contract",
          `${label}: async.terminalStates must list the verified terminal states`
        );
      }
    }

    if (!operation.compatibility?.breakingChangePolicy) {
      fail("registry", `${label}: compatibility.breakingChangePolicy is required`);
    }
    if (operation.stability === "deprecated" && !operation.compatibility?.replacedBy) {
      fail("registry", `${label}: a deprecated operation must name compatibility.replacedBy`);
    }
    if (operation.stability === "retired" && operation.response?.success?.status < 400) {
      fail("registry", `${label}: a retired operation must not declare a 2xx success status`);
    }

    for (const field of ["handler", "owner", "stateWriter", "readback", "projection"]) {
      if (!operation.evidence?.[field]) {
        fail("operation-map", `${label}: evidence.${field} is required`);
      }
    }
  }

  for (const [operationId, verification] of Object.entries(contract.verification ?? {})) {
    if (!seenIds.has(operationId)) {
      fail("verification", `${operationId}: verification recorded for an unpublished operation`);
    }
    for (const stage of ["implementation", "integration", "deployment", "runtime"]) {
      if (!["verified", "unverified", "blocked"].includes(verification[stage])) {
        fail(
          "verification",
          `${operationId}: verification.${stage} must be verified|unverified|blocked`
        );
      }
    }
  }
  for (const operationId of seenIds.keys()) {
    if (!contract.verification?.[operationId]) {
      fail(
        "verification",
        `${operationId}: no verification record (implementation/integration/deployment/runtime)`
      );
    }
  }
}

function checkHandlers(contract, handlers) {
  for (const operation of contract.operations) {
    if (!hasHandler(handlers, operation.path)) {
      fail(
        "documented-without-handler",
        `${operation.operationId}: ${operation.method} ${operation.path} has no verified Gateway handler`
      );
    }
  }
}

function checkPublicRoutes(contract, preAuthRoutes) {
  const documented = contract.operations.map((operation) => operation.path);
  const isDocumented = (route) =>
    documented.some((path) => matchesPattern(path, route) || matchesPrefix(path, route));

  for (const route of preAuthRoutes) {
    if (isDocumented(route)) continue;
    if (INTERNAL_PRE_AUTH_ROUTES[route]) continue;
    fail(
      "undocumented-public-route",
      `${route} is reachable before the auth gate but is neither published nor classified internal`
    );
  }

  const publishedPaths = new Set(documented);
  for (const [route, reason] of Object.entries(INTERNAL_PRE_AUTH_ROUTES)) {
    if (!preAuthRoutes.includes(route)) {
      fail(
        "stale-classification",
        `${route} is classified internal but no longer exists (${reason})`
      );
    }
    // Exact match only: a route such as /api/v1/integrations/callback is
    // shadowed by the published /api/v1/integrations/{provider} pattern but is
    // still a distinct internal route.
    if (publishedPaths.has(route)) {
      fail("stale-classification", `${route} is classified internal but is now published`);
    }
  }
}

function checkSdk(contract, sdkRoutes) {
  const documented = contract.operations.map((operation) => operation.path);

  for (const route of sdkRoutes) {
    const covered = documented.some(
      (path) => matchesPattern(path, route) || matchesPrefix(path, route)
    );
    if (!covered) {
      fail("sdk-drift", `SDK calls ${route}, which the contract does not publish`);
    }
  }

  const sdkText = SDK_SOURCES.map((file) => read(file)).join("\n");
  for (const operation of contract.operations) {
    if (!operation.sdk) continue;
    const { namespace, method } = operation.sdk;
    const routeCovered = sdkRoutes.some(
      (route) => matchesPattern(operation.path, route) || matchesPrefix(operation.path, route)
    );
    if (!routeCovered) {
      fail(
        "sdk-drift",
        `${operation.operationId}: claims sdk binding ${namespace}.${method}() but no SDK module calls ${operation.path}`
      );
    }
    if (!new RegExp(`\\b${method}\\s*:`).test(sdkText)) {
      fail(
        "sdk-drift",
        `${operation.operationId}: claims sdk binding ${namespace}.${method}() but the SDK has no "${method}" method`
      );
    }
  }
}

function checkPublicExposure(contract) {
  // These exact public operation/error identifiers describe credential management;
  // their names are not credential material. All other occurrences remain forbidden.
  const publicKeyIdentifiers = [
    "api_keys_list",
    "api_keys_read",
    "api_keys_issue",
    "api_keys_revoke",
    "api_key_workspace_read",
    "api_key_activation_read",
    "api_keys_unavailable",
    "api_keys_invalid_response",
  ];
  const serialized = JSON.stringify(publicProjection(contract));
  const exposureText = publicKeyIdentifiers.reduce(
    (text, identifier) =>
      text.replaceAll(JSON.stringify(identifier), '"scoped-credential-contract"'),
    serialized
  );
  for (const token of FORBIDDEN_PUBLIC_TOKENS) {
    if (exposureText.toLowerCase().includes(token.toLowerCase())) {
      fail("internal-exposure", `public projection contains the forbidden token "${token}"`);
    }
  }
  for (const operation of contract.operations) {
    if (operation.evidence?.handler && serialized.includes(operation.evidence.handler)) {
      fail(
        "internal-exposure",
        `${operation.operationId}: handler path leaked into the public projection`
      );
    }
  }
}

function checkDocs(contract) {
  const doc = read("docs/platform/operations.md");
  if (!doc) return;
  for (const operation of contract.operations) {
    if (!doc.includes(operation.operationId)) {
      fail("docs-drift", `docs/platform/operations.md does not cover ${operation.operationId}`);
    }
  }
}

// ─── Main ───────────────────────────────────────────────────────────────────

const contract = JSON.parse(read(CONTRACT_PATH) || "{}");

if (!contract.operations?.length) {
  fail("registry", `${CONTRACT_PATH} has no operations`);
} else {
  const handlers = collectHandlers();
  const preAuthRoutes = collectPreAuthRoutes();
  const sdkRoutes = collectSdkRoutes();

  checkRegistry(contract);
  checkHandlers(contract, handlers);
  checkPublicRoutes(contract, preAuthRoutes);
  checkSdk(contract, sdkRoutes);
  checkPublicExposure(contract);
  checkDocs(contract);

  notes.push(`contract: ${contract.contractVersion}`);
  notes.push(`operations: ${contract.operations.length}`);
  notes.push(
    `handler patterns: ${handlers.exact.length} exact, ${handlers.prefixes.length} prefix`
  );
  notes.push(`pre-auth routes: ${preAuthRoutes.length}`);
  notes.push(`sdk routes: ${sdkRoutes.length}`);
}

for (const note of notes) console.log(`  ${note}`);

if (failures.length > 0) {
  console.error(`\nPlatform contract check FAILED (${failures.length}):`);
  for (const failure of failures) {
    console.error(`  [${failure.check}] ${failure.message}`);
  }
  process.exit(1);
}

console.log("\nPlatform contract check passed.");
