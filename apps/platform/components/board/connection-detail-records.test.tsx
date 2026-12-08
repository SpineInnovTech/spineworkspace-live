// @vitest-environment jsdom

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const { detail } = vi.hoisted(() => ({ detail: { current: null as null | Record<string, unknown> } }));

vi.mock("@/lib/board-client", () => ({
  useConnectionDetail: () => ({
    data: detail.current,
    error: undefined,
    isLoading: false,
    isValidating: false,
    mutate: vi.fn(),
  }),
  BoardApiError: class BoardApiError extends Error {},
  useBoardSurface: () => ({
    data: undefined,
    error: undefined,
    isLoading: false,
    isValidating: false,
    mutate: vi.fn(),
  }),
}));

const connectionDetail = () => ({
  asOf: "2026-11-13T00:00:00Z",
  source: "connector",
  connection: {
        id: "conn-1",
        displayName: "HubSpot",
        provider: "hubspot",
        authorizationStatus: "active",
        health: "reported",
        kind: "crm",
        transport: "managed",
        custody: "provider",
        workspaceId: "workspace-a",
        ownerId: "owner-a",
        ownerKind: "workspace",
        provenanceSource: "catalog",
        discoveredAt: "2026-11-13T00:00:00Z",
        authorityKind: "host",
        capabilityVersion: "1",
        updatedAt: "2026-11-13T00:00:00Z",
        revokedAt: "",
        authorityConfirmedAt: "2026-11-13T00:00:00Z",
        requestedScopes: ["crm.read"],
        grantedScopes: ["crm.read"],
        facts: {
          connected: { state: "yes", reason: "Authorization is current.", evidenceSource: "owner", observedAt: "2026-11-13T00:00:00Z" },
          executable: { state: "unknown", reason: "Execution was not observed.", evidenceSource: "", observedAt: "" },
          ingestible: { state: "no", reason: "No ingest evidence.", evidenceSource: "owner", observedAt: "2026-11-13T00:00:00Z" },
          persistent: { state: "unknown", reason: "Persistence was not observed.", evidenceSource: "", observedAt: "" },
        },
        grants: [{ id: "grant-1", status: "active", scopes: ["crm.read"], grantedAt: "2026-11-13T00:00:00Z", expiresAt: "", revokedAt: "" }],
        consumers: [{ id: "consumer-1", label: "Twin", kind: "agent", status: "current", addedAt: "2026-11-13T00:00:00Z", revokedAt: "" }],
        capabilityRoutes: [{ id: "route-1", capabilityId: "crm.account.read", operation: "read", riskClass: "low", enabled: true, requiresApproval: false }],
  },
});

import { ConnectionDetail } from "./connection-detail";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  detail.current = connectionDetail();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

it("renders connection facts, grants, consumers, and routes as console cards", async () => {
  await act(async () => {
    root.render(<ConnectionDetail connectionId="conn-1" scope="scope" canInspectSync={false} />);
  });

  const cards = [...container.querySelectorAll("div, li")].filter((node) =>
    node.className.includes("shadow-sm") && node.className.includes("bg-card"),
  );
  expect(cards.length).toBeGreaterThanOrEqual(7);
  expect(container.textContent).toContain("crm.account.read");
  expect(container.textContent).toContain("Authorization is current.");
  const reason = [...container.querySelectorAll("dd")].find((node) => node.textContent === "Authorization is current.");
  expect(reason?.className).toContain("text-sm");
  expect(reason?.className).toContain("leading-6");
  expect(cards.every((node) => !node.className.includes("bg-muted"))).toBe(true);
  const idLabel = [...container.querySelectorAll("p")].find((node) => node.textContent === "Connection id");
  expect(idLabel?.className).toContain("text-[11px]");
  expect(idLabel?.className).toContain("tracking-[0.16em]");
  expect(container.innerHTML).toContain("px-4 py-4 lg:px-6");
  expect(container.innerHTML).not.toContain("lg:p-6");
});

it("offers activation only for a tenant-owned healthy connection with live consent", async () => {
  const renderWith = async (mutate: (connection: Record<string, unknown>) => void) => {
    const view = connectionDetail();
    mutate(view.connection as unknown as Record<string, unknown>);
    detail.current = view as unknown as Record<string, unknown>;
    await act(async () => {
      root.render(<ConnectionDetail connectionId="conn-1" scope="scope" canInspectSync />);
    });
  };

  // Active personal connection: the workspace activation path is not offered.
  await renderWith((connection) => { connection.ownerKind = "personal"; });
  expect(container.textContent).not.toContain("Review activation");

  // Tenant-owned but unhealthy: evidence does not support activation yet.
  await renderWith((connection) => { connection.ownerKind = "tenant"; });
  expect(container.textContent).not.toContain("Review activation");

  // Tenant-owned, healthy and consented: the affordance appears.
  await renderWith((connection) => { connection.ownerKind = "tenant"; connection.health = "healthy"; });
  expect(container.textContent).toContain("Review activation");
});
