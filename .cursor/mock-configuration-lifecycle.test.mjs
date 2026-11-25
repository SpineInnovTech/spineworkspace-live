import assert from "node:assert/strict";
import test from "node:test";

import { fixtureIdentity } from "./mock-workspace-identity.mjs";
import {
  MOCK_CONFIG_ACTIVE_ID,
  MOCK_CONFIG_DRAFT_ID,
  handleConfigurationLifecycleRoute,
} from "./mock-configuration-lifecycle.mjs";

const identity = fixtureIdentity("Bearer customer-zero-local");
assert.ok(identity);

const headers = {
  "x-tenant-id": identity.tenant_id,
  "x-expected-workspace-id": identity.workspace_id,
};

test("versions list returns configuration-lifecycle.v1 with active id", () => {
  const hit = handleConfigurationLifecycleRoute({
    pathname: "/api/v1/configuration-lifecycle/versions",
    method: "GET",
    headers,
    identity,
    search: "",
  });
  assert.equal(hit.handled, true);
  assert.equal(hit.status, 200);
  assert.equal(hit.body.format, "configuration-lifecycle.v1");
  assert.equal(hit.body.data.activeVersionId, MOCK_CONFIG_ACTIVE_ID);
  assert.equal(hit.body.data.versions.length, 2);
});

test("version detail and impact resolve mock ids", () => {
  const detail = handleConfigurationLifecycleRoute({
    pathname: `/api/v1/configuration-lifecycle/versions/${MOCK_CONFIG_DRAFT_ID}`,
    method: "GET",
    headers,
    identity,
    search: "",
  });
  assert.equal(detail.body.data.version.id, MOCK_CONFIG_DRAFT_ID);

  const impact = handleConfigurationLifecycleRoute({
    pathname: `/api/v1/configuration-lifecycle/versions/${MOCK_CONFIG_DRAFT_ID}/impact`,
    method: "GET",
    headers,
    identity,
    search: "",
  });
  assert.equal(impact.body.data.preview.versionId, MOCK_CONFIG_DRAFT_ID);
  assert.equal(impact.body.data.preview.changes.length, 1);
});

test("rejects query strings like production gateway", () => {
  const hit = handleConfigurationLifecycleRoute({
    pathname: "/api/v1/configuration-lifecycle/versions",
    method: "GET",
    headers,
    identity,
    search: "?debug=1",
  });
  assert.equal(hit.status, 404);
});