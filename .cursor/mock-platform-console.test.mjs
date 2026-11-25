import assert from "node:assert/strict";
import test from "node:test";

import { fixtureIdentity } from "./mock-workspace-identity.mjs";
import {
  handlePlatformConsoleRoute,
  mockPlatformApprovalQueue,
  mockPlatformApprovalReview,
  mockPlatformConnections,
  mockPlatformGovernanceConsole,
  mockPlatformAccessGrants,
  MOCK_ACTIVATION_RUN_ID,
  mockPlatformActivationRuns,
  mockPlatformActivationRunDetail,
  mockPlatformWorkspaceDiscovery,
  mockPlatformKnowledgeSearch,
  mockPlatformContinuityConsole,
  mockPlatformOnboardingSchema,
  mockPlatformMcpInventory,
  mockPlatformDeveloperConsole,
  mockPlatformTwinSignals,
  mockPlatformCognitiveMemories,
  mockPlatformKnowledgeDocuments,
  mockPlatformPipelineConsole,
  mockPlatformContextGraph,
  mockPlatformIntelligenceConsole,
  mockPlatformBillingUsage,
} from "./mock-platform-console.mjs";

const identity = fixtureIdentity("Bearer customer-zero-local");
assert.ok(identity);

const headers = {
  "x-tenant-id": identity.tenant_id,
  "x-expected-workspace-id": identity.workspace_id,
};

test("approval queue returns scoped workspace plans for admin fixture", () => {
  const result = mockPlatformApprovalQueue(identity, headers);
  assert.equal(result.ok, true);
  assert.equal(result.body.approvals.length, 2);
  assert.equal(result.body.scope.tenantId, identity.tenant_id);
  assert.equal(result.body.fixture, true);
});

test("connections list is tenant-scoped marketplace data", () => {
  const result = mockPlatformConnections(identity, headers);
  assert.equal(result.ok, true);
  assert.equal(result.body.data.length, 2);
  assert.equal(result.body.data[0].workspaceId, identity.workspace_id);
});

test("router handles govern approvals without query string", () => {
  const hit = handlePlatformConsoleRoute({
    pathname: "/api/v1/govern/approvals",
    method: "GET",
    headers: { authorization: "Bearer customer-zero-local", ...headers },
    identity,
    search: "",
  });
  assert.equal(hit.handled, true);
  assert.equal(hit.status, 200);
  assert.equal(hit.body.truncated, false);
});

test("router rejects approval queue query strings like production gateway", () => {
  const hit = handlePlatformConsoleRoute({
    pathname: "/api/v1/govern/approvals",
    method: "GET",
    headers,
    identity,
    search: "?debug=1",
  });
  assert.equal(hit.status, 400);
});

test("approval review returns review_only projection for queued plan ids", () => {
  const result = mockPlatformApprovalReview(identity, headers, "xpl_mock_console_1");
  assert.equal(result.ok, true);
  assert.equal(result.body.mode, "review_only");
  assert.equal(result.body.review.planId, "xpl_mock_console_1");
  assert.match(result.body.review.planHash, /^[a-f0-9]{64}$/);
});

test("router serves GET govern approval by plan id", () => {
  const hit = handlePlatformConsoleRoute({
    pathname: "/api/v1/govern/approvals/xpl_mock_console_2",
    method: "GET",
    headers: { authorization: "Bearer customer-zero-local", ...headers },
    identity,
    search: "",
  });
  assert.equal(hit.handled, true);
  assert.equal(hit.status, 200);
  assert.equal(hit.body.review.capabilityId, "email.send");
});

test("connection detail returns one scoped marketplace record", () => {
  const hit = handlePlatformConsoleRoute({
    pathname: "/api/v1/marketplace/connections/cnn_mock_hubspot",
    method: "GET",
    headers: { authorization: "Bearer customer-zero-local", ...headers },
    identity,
    search: "",
  });
  assert.equal(hit.handled, true);
  assert.equal(hit.status, 200);
  assert.equal(hit.body.data.connectionId, "cnn_mock_hubspot");
  assert.equal(hit.body.fixture, true);
});

test("approval review is 404 for unknown plan id", () => {
  const hit = handlePlatformConsoleRoute({
    pathname: "/api/v1/govern/approvals/xpl_unknown",
    method: "GET",
    headers,
    identity,
    search: "",
  });
  assert.equal(hit.status, 404);
});

test("governance console traces returns scoped governance-console.v1 evidence", () => {
  const result = mockPlatformGovernanceConsole(identity, headers, "traces");
  assert.equal(result.ok, true);
  assert.equal(result.body.view, "traces");
  assert.equal(result.body.rows.length, 2);
  assert.equal(result.body.scope.principalId, identity.user.id);
});

test("access grants returns scoped access-grants.v1 evidence", () => {
  const result = mockPlatformAccessGrants(identity, headers);
  assert.equal(result.ok, true);
  assert.equal(result.body.version, "access-grants.v1");
  assert.equal(result.body.records.length, 2);
  assert.equal(result.body.scope.principalId, identity.user.id);
});

test("router serves GET access grants", () => {
  const hit = handlePlatformConsoleRoute({
    pathname: "/api/v1/access/grants",
    method: "GET",
    headers: { authorization: "Bearer customer-zero-local", ...headers },
    identity,
    search: "",
  });
  assert.equal(hit.handled, true);
  assert.equal(hit.status, 200);
  assert.equal(hit.body.records[0].clientId, "claude-desktop");
});

test("router serves GET governance-console traces", () => {
  const hit = handlePlatformConsoleRoute({
    pathname: "/api/v1/governance-console/traces",
    method: "GET",
    headers: { authorization: "Bearer customer-zero-local", ...headers },
    identity,
    search: "",
  });
  assert.equal(hit.handled, true);
  assert.equal(hit.status, 200);
  assert.equal(hit.body.rows[0].correlationId, "corr_mock_console_1");
});

test("activation runs list is workspace-scoped fixture", () => {
  const result = mockPlatformActivationRuns(identity, headers);
  assert.equal(result.ok, true);
  assert.equal(result.body.runs.length, 1);
  assert.equal(result.body.runs[0].runId, MOCK_ACTIVATION_RUN_ID);
  assert.equal(result.body.runs[0].sourceRef, "cnn_mock_hubspot");
  assert.equal(result.body.fixture, true);
});

test("workspace discovery envelope is tenant-scoped for platform adapter", () => {
  const result = mockPlatformWorkspaceDiscovery(identity, { "x-tenant-id": identity.tenant_id });
  assert.equal(result.ok, true);
  assert.equal(result.body.tenantId, identity.tenant_id);
  assert.equal(result.body.workspaceId, identity.workspace_id);
  assert.equal(result.body.data.capabilities.length, 2);
  assert.equal(result.body.data.navigation[0].items.length, 3);
});

test("billing usage returns one labeled zero meter for the session tenant", () => {
  const result = mockPlatformBillingUsage(identity, headers, identity.tenant_id);
  assert.equal(result.ok, true);
  assert.equal(result.body.fixture, true);
  assert.equal(result.body.usage[0].metric_key, "console.reads (mock)");
  assert.equal(result.body.usage[0].total, 0);
  const other = mockPlatformBillingUsage(identity, headers, "other-tenant");
  assert.equal(other.ok, false);
  assert.equal(other.status, 403);
});

test("router serves GET billing usage for the session tenant", () => {
  const hit = handlePlatformConsoleRoute({
    pathname: `/api/v1/billing/usage/${identity.tenant_id}`,
    method: "GET",
    headers,
    identity,
    search: "",
  });
  assert.equal(hit.handled, true);
  assert.equal(hit.status, 200);
  assert.equal(hit.body.usage.length, 1);
});

test("intelligence console returns the disabled default policy", () => {
  const result = mockPlatformIntelligenceConsole(identity, headers);
  assert.equal(result.ok, true);
  assert.equal(result.body.version, "intelligence-console.v1");
  assert.equal(result.body.control.policy.routing.enabled, false);
  assert.equal(result.body.routes.length, 0);
  assert.equal(result.body.previews.length, 0);
  assert.equal(result.body.memoryProvider.configured, false);
});

test("router serves GET intelligence-console without a query", () => {
  const hit = handlePlatformConsoleRoute({
    pathname: "/api/v1/intelligence-console",
    method: "GET",
    headers,
    identity,
    search: "",
  });
  assert.equal(hit.handled, true);
  assert.equal(hit.status, 200);
  assert.equal(hit.body.catalogState, "loaded");
});

test("context graph returns two labeled admitted nodes", () => {
  const result = mockPlatformContextGraph(identity, headers);
  assert.equal(result.ok, true);
  assert.equal(result.body.version, "context-graph.v1");
  assert.equal(result.body.nodes.length, 2);
  assert.equal(result.body.edges.length, 1);
  assert.equal(result.body.nodes[0].label, "Northwind (mock)");
  assert.match(result.body.nodes[0].evidenceRef, /^intake:[a-f0-9]{64}$/);
});

test("router serves GET context-graph without a query", () => {
  const hit = handlePlatformConsoleRoute({
    pathname: "/api/v1/context-graph",
    method: "GET",
    headers,
    identity,
    search: "",
  });
  assert.equal(hit.handled, true);
  assert.equal(hit.status, 200);
  assert.equal(hit.body.truncated, false);
});

test("pipeline console returns one labeled observation", () => {
  const result = mockPlatformPipelineConsole(identity, headers);
  assert.equal(result.ok, true);
  assert.equal(result.body.version, "pipeline-console.v1");
  assert.equal(result.body.scope.principalId, identity.user.id);
  assert.equal(result.body.runs[0].source, "hubspot (mock)");
  assert.equal(result.body.fixture, true);
  assert.match(result.body.runs[0].id, /^pr_[a-f0-9]{64}$/);
});

test("router serves GET pipeline-console without a query", () => {
  const hit = handlePlatformConsoleRoute({
    pathname: "/api/v1/pipeline-console",
    method: "GET",
    headers,
    identity,
    search: "",
  });
  assert.equal(hit.handled, true);
  assert.equal(hit.status, 200);
  assert.equal(hit.body.runs.length, 1);
});

test("knowledge documents returns one labeled record", () => {
  const result = mockPlatformKnowledgeDocuments(identity, headers);
  assert.equal(result.ok, true);
  assert.equal(result.body.fixture, true);
  assert.equal(result.body.data[0].title, "Northwind renewal brief (mock)");
  assert.equal(result.body.data[0].entity_type, "account");
  assert.equal(result.body.data[0].status, "ready");
});

test("router serves GET knowledge documents without a query", () => {
  const hit = handlePlatformConsoleRoute({
    pathname: "/api/v1/knowledge/documents",
    method: "GET",
    headers,
    identity,
    search: "",
  });
  assert.equal(hit.handled, true);
  assert.equal(hit.status, 200);
  assert.equal(hit.body.data.length, 1);
});

test("cognitive memories returns one labeled approved note", () => {
  const result = mockPlatformCognitiveMemories(identity, headers);
  assert.equal(result.ok, true);
  assert.equal(result.body.fixture, true);
  assert.equal(result.body.data[0].content, "Northwind renewal note (mock)");
  assert.equal(result.body.data[0].status, "active");
});

test("router serves GET cognitive memories without a query", () => {
  const hit = handlePlatformConsoleRoute({
    pathname: "/api/v1/cognitive/memories",
    method: "GET",
    headers,
    identity,
    search: "",
  });
  assert.equal(hit.handled, true);
  assert.equal(hit.status, 200);
  assert.equal(hit.body.data.length, 1);
  const rejected = handlePlatformConsoleRoute({
    pathname: "/api/v1/cognitive/memories",
    method: "GET",
    headers,
    identity,
    search: "?q=renewal",
  });
  assert.equal(rejected.status, 400);
});

test("twin signals are admitted records without inference", () => {
  const result = mockPlatformTwinSignals(identity, headers);
  assert.equal(result.ok, true);
  assert.equal(result.body.inferencePerformed, false);
  assert.equal(result.body.scope.principalId, identity.user.id);
  assert.equal(result.body.signals[0].label, "Northwind renewal (mock)");
});

test("router serves POST cognitive twin signals", () => {
  const hit = handlePlatformConsoleRoute({
    pathname: "/api/v1/cognitive/twin/signals",
    method: "POST",
    headers,
    identity,
    search: "",
  });
  assert.equal(hit.handled, true);
  assert.equal(hit.status, 200);
  assert.equal(hit.body.signals.length, 1);
});

test("developer console returns an empty labeled usage snapshot", () => {
  const result = mockPlatformDeveloperConsole(identity, headers);
  assert.equal(result.ok, true);
  assert.equal(result.body.coverage, "console_api_checks");
  assert.equal(result.body.scope.workspaceId, identity.workspace_id);
  assert.equal(result.body.usage.requests, 0);
  assert.equal(result.body.webhookRuntime.available, false);
  assert.equal(result.body.operations[0].label, "Session actor (mock)");
});

test("mcp inventory returns a labeled discovered server", () => {
  const result = mockPlatformMcpInventory(identity, headers);
  assert.equal(result.ok, true);
  assert.equal(result.body.version, "mcp-inventory.v1");
  assert.equal(result.body.scope.tenantId, identity.tenant_id);
  assert.equal(result.body.items[0].name, "Northwind MCP (mock)");
  assert.equal(result.body.discoveryConfigured, false);
});

test("router serves GET mcp-inventory without query", () => {
  const hit = handlePlatformConsoleRoute({
    pathname: "/api/v1/mcp-inventory",
    method: "GET",
    headers,
    identity,
    search: "",
  });
  assert.equal(hit.handled, true);
  assert.equal(hit.status, 200);
  assert.equal(hit.body.items[0].serverId, "srv_mock_northwind");
});

test("onboarding schema returns a scoped validated record", () => {
  const result = mockPlatformOnboardingSchema(identity, headers);
  assert.equal(result.ok, true);
  assert.equal(result.body.record.tenantId, identity.tenant_id);
  assert.equal(result.body.record.workspaceId, identity.workspace_id);
  assert.equal(result.body.record.version, 1);
  assert.equal(result.body.record.status, "validated");
  assert.equal(result.body.record.schema.capabilities[0], "crm.account.update");
  assert.equal(result.body.label, "mock-gateway — validated workspace schema sample");
});

test("router serves GET onboarding/schema without query", () => {
  const hit = handlePlatformConsoleRoute({
    pathname: "/api/v1/onboarding/schema",
    method: "GET",
    headers,
    identity,
    search: "",
  });
  assert.equal(hit.handled, true);
  assert.equal(hit.status, 200);
  assert.equal(hit.body.record.schemaId, "schema_mock_workspace_1");
});

test("knowledge search returns scoped gateway envelope", () => {
  const result = mockPlatformKnowledgeSearch(identity, headers, "renewal", "20");
  assert.equal(result.ok, true);
  assert.equal(result.body.success, true);
  assert.equal(result.body.data.query, "renewal");
  assert.equal(result.body.data.results[0].chunkId, "chunk_mock_renewal_1");
  assert.equal(result.body.fixture, true);
});

test("continuity console evidence matches continuity-console.v1", () => {
  const result = mockPlatformContinuityConsole(identity, headers);
  assert.equal(result.ok, true);
  assert.equal(result.body.version, "continuity-console.v1");
  assert.equal(result.body.scope.principalId, identity.user.id);
  assert.equal(result.body.runs[0].workTitle, "Northwind renewal save");
});

test("router serves GET knowledge/search with query", () => {
  const hit = handlePlatformConsoleRoute({
    pathname: "/api/v1/knowledge/search",
    method: "GET",
    headers: { authorization: "Bearer customer-zero-local", ...headers },
    identity,
    search: "?q=renewal&limit=5",
  });
  assert.equal(hit.handled, true);
  assert.equal(hit.status, 200);
  assert.equal(hit.body.data.results.length, 1);
});

test("router serves GET continuity-console without query", () => {
  const hit = handlePlatformConsoleRoute({
    pathname: "/api/v1/continuity-console",
    method: "GET",
    headers: { authorization: "Bearer customer-zero-local", ...headers },
    identity,
    search: "",
  });
  assert.equal(hit.handled, true);
  assert.equal(hit.status, 200);
  assert.equal(hit.body.runs[0].planId, "xpl_mock_console_1");
});

test("router serves GET workspace/discovery", () => {
  const hit = handlePlatformConsoleRoute({
    pathname: "/api/v1/workspace/discovery",
    method: "GET",
    headers: { authorization: "Bearer customer-zero-local", "x-tenant-id": identity.tenant_id },
    identity,
    search: "",
  });
  assert.equal(hit.handled, true);
  assert.equal(hit.status, 200);
  assert.equal(hit.body.contractVersion, "workspace-discovery.v1");
  assert.equal(hit.body.data.capabilities[0].id, "crm.account.update");
});

test("router serves GET activation runs and run detail", () => {
  const listed = handlePlatformConsoleRoute({
    pathname: "/api/v1/activation/runs",
    method: "GET",
    headers: { authorization: "Bearer customer-zero-local", ...headers },
    identity,
    search: "?limit=1",
  });
  assert.equal(listed.handled, true);
  assert.equal(listed.status, 200);
  assert.equal(listed.body.runs[0].runId, MOCK_ACTIVATION_RUN_ID);

  const detail = handlePlatformConsoleRoute({
    pathname: `/api/v1/activation/runs/${MOCK_ACTIVATION_RUN_ID}`,
    method: "GET",
    headers: { authorization: "Bearer customer-zero-local", ...headers },
    identity,
    search: "",
  });
  assert.equal(detail.handled, true);
  assert.equal(detail.status, 200);
  assert.equal(detail.body.run.steps.length, 4);
  assert.equal(detail.body.run.steps[2].label, "Hydration");
});