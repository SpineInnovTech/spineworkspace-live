import assert from "node:assert/strict";
import test from "node:test";

import { fixtureIdentity } from "./mock-workspace-identity.mjs";
import {
  handlePlatformConsoleRoute,
  mockPlatformApprovalQueue,
  mockPlatformConnections,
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