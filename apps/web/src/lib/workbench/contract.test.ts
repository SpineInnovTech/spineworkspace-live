/**
 * Contract guard tests, written against the real Gateway shape in
 * `services/gateway/src/platform-discovery.ts`.
 *
 * Runs with the repo's existing unit runner:
 * `pnpm --filter @integratewise/web test:unit` (`tsx --test "src/**\/*.test.ts"`).
 * Pure — no network, no React, no gateway.
 *
 * The fixture below is a literal copy of what `handleWorkspaceDiscovery`
 * returns. If these tests start failing, the Gateway changed and this file is
 * the first place that should notice.
 */

import assert from "node:assert/strict";
import { test } from "node:test";

import {
  capabilitiesWereResolved,
  isCompatibleContract,
  isNavigable,
  isWorkspaceDiscoveryResponse,
  visibleItems,
  WORKSPACE_DISCOVERY_CONTRACT,
  type NavigationSection,
  type PlatformResponse,
  type WorkspaceDiscovery,
} from "./contract";

// ─── Fixture: mirrors platform-discovery.ts ──────────────────────────────────

const gatewayResponse: PlatformResponse<WorkspaceDiscovery> = {
  contractVersion: "workspace-discovery.v1",
  traceId: "0f8c1a2b3c4d5e6f7a8b9c0d1e2f3a4b",
  tenantId: "iw-customer-zero",
  workspaceId: "wsp_iw-customer-zero",
  generatedAt: "2026-08-06T07:00:00.000Z",
  freshness: "stale",
  state: "degraded",
  data: {
    navigation: [
      {
        id: "work",
        label: "Work",
        items: [
          { id: "home", label: "Home", route: "/", visibility: "visible", access: "read" },
          {
            id: "tasks",
            label: "Tasks",
            route: "/tasks",
            visibility: "disabled",
            access: "operate",
            reasonDisabled: "Requires operate access.",
          },
        ],
      },
    ],
    projections: [{ id: "inbox", route: "/inbox", state: "ready" }],
    connectors: { available: 0, connected: 0, degraded: 0, syncRunning: 0 },
    capabilities: [],
    approvals: { pending: 0, urgent: 0 },
    continuity: { freshness: "stale", contextAvailable: false },
    health: { gateway: "healthy", spine: "healthy", integrations: "unavailable" },
  },
  errors: {
    capabilities:
      "No capability resolver is wired to discovery yet. Absence here does not mean denial.",
  },
};

// ─── Envelope guard ──────────────────────────────────────────────────────────

test("accepts the Gateway's actual discovery envelope", () => {
  assert.equal(isWorkspaceDiscoveryResponse(gatewayResponse), true);
});

test("rejects a payload that is only the inner data, without the envelope", () => {
  // The regression that motivated this file: a contract written from the spec
  // expected `data` at the top level and rejected every real response.
  assert.equal(isWorkspaceDiscoveryResponse(gatewayResponse.data), false);
});

test("rejects structurally broken envelopes", () => {
  const cases: Array<[string, unknown]> = [
    ["null", null],
    ["a string", "discovery"],
    ["an array", []],
    ["missing contractVersion", { ...gatewayResponse, contractVersion: undefined }],
    ["missing tenantId", { ...gatewayResponse, tenantId: undefined }],
    ["missing data", { ...gatewayResponse, data: undefined }],
    [
      "data missing navigation",
      { ...gatewayResponse, data: { ...gatewayResponse.data, navigation: undefined } },
    ],
    [
      "data missing health",
      { ...gatewayResponse, data: { ...gatewayResponse.data, health: undefined } },
    ],
  ];

  for (const [label, payload] of cases) {
    assert.equal(isWorkspaceDiscoveryResponse(payload), false, `should reject: ${label}`);
  }
});

test("an empty-but-valid workspace is accepted, not treated as malformed", () => {
  // A tenant with no connectors and no capabilities is a real state the shell
  // must render. It looks identical to a broken read unless the guard
  // distinguishes them, and only one of the two may render as content.
  assert.equal(isWorkspaceDiscoveryResponse(gatewayResponse), true);
  assert.equal(gatewayResponse.data.connectors.connected, 0);
  assert.equal(gatewayResponse.data.capabilities.length, 0);
});

// ─── Contract version ────────────────────────────────────────────────────────

test("accepts the version it was written against, rejects other majors", () => {
  assert.equal(isCompatibleContract(WORKSPACE_DISCOVERY_CONTRACT), true);
  assert.equal(isCompatibleContract("workspace-discovery.v1"), true);
  assert.equal(isCompatibleContract("workspace-discovery.v2"), false);
  assert.equal(isCompatibleContract("something-else.v1"), false);
});

// ─── Capability resolution ───────────────────────────────────────────────────

test("an empty capability list with an errors entry means unresolved, not denied", () => {
  // The distinction that keeps the Authority Law intact in both directions:
  // treating unresolved as "allowed" invents authority, treating it as
  // "denied" hides the product.
  assert.equal(capabilitiesWereResolved(gatewayResponse), false);

  const resolved: PlatformResponse<WorkspaceDiscovery> = {
    ...gatewayResponse,
    errors: undefined,
  };
  assert.equal(capabilitiesWereResolved(resolved), true);
});

// ─── Navigation projection ───────────────────────────────────────────────────

test("disabled items stay visible and carry their reason", () => {
  const section = gatewayResponse.data.navigation[0] as NavigationSection;
  const items = visibleItems(section);

  // Disabled is rendered, not dropped — hiding it leaves the user nothing to
  // act on and makes the product look smaller than it is.
  assert.equal(items.length, 2);

  const tasks = items.find((item) => item.id === "tasks");
  assert.ok(tasks);
  assert.equal(isNavigable(tasks), false);
  assert.equal(tasks.reasonDisabled, "Requires operate access.");
});

test("hidden items are omitted entirely", () => {
  const section: NavigationSection = {
    id: "platform",
    label: "Platform",
    items: [
      { id: "a", label: "A", route: "/a", visibility: "visible", access: "read" },
      { id: "b", label: "B", route: "/b", visibility: "hidden", access: "admin" },
    ],
  };

  const items = visibleItems(section);
  assert.equal(items.length, 1);
  assert.equal(items[0].id, "a");
});
