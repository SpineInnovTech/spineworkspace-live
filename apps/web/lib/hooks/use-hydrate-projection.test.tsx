// @vitest-environment jsdom
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, renderHook } from "@testing-library/react";
import { useHydrateProjection, ProjectionDataProvider } from "./use-hydrate-projection";
import type { AuthorizedProjectionPayload } from "@/components/projections/domain-view-shell";

type QaWindow = Window & {
  __WORKBENCH_QA_MODE__?: boolean;
  __WORKBENCH_ENTITIES__?: Record<string, unknown[]>;
};
const qaWindow = window as QaWindow;

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  delete qaWindow.__WORKBENCH_QA_MODE__;
  delete qaWindow.__WORKBENCH_ENTITIES__;
});

describe("Projection hydration ownership", () => {
  it("never accepts browser-injected QA globals in the production application", () => {
    vi.stubEnv("NODE_ENV", "production");
    qaWindow.__WORKBENCH_QA_MODE__ = true;
    qaWindow.__WORKBENCH_ENTITIES__ = {
      account: [{ id: "invented", name: "Injected account" }],
    };
    const { result } = renderHook(() => useHydrateProjection());
    expect(result.current.data).toBeNull();
    expect(result.current.status.state).toBe("unavailable");
  });
  it("keeps the current selected view and explicit KPI value from an authorized payload", () => {
    const payload = {
      workbench: {
        tenant_id: "tenant-a",
        workspace_id: "workspace-a",
        projection_id: "finance",
        composed_at: new Date().toISOString(),
        profile: {
          selectedView: { id: "invoice-approvals", entity: "Invoice", path: "invoice-approvals" },
          dimensions: { principalId: "principal-a" },
        },
        entities: {
          invoice: [{ id: "invoice-a", name: "Authorized invoice", metadata: { amount: 0 } }],
        },
        summary: { collectionsRate: 0 },
        signals: [],
        capabilities: [],
        readiness: { overall_state: "live", overall_score: 75 },
        twinContext: { recent_proposals: [] },
      },
    } as unknown as AuthorizedProjectionPayload;
    const { result } = renderHook(() => useHydrateProjection(), {
      wrapper: ({ children }) => (
        <ProjectionDataProvider payload={payload} projectionId="finance" isGatewayConfigured>
          {children}
        </ProjectionDataProvider>
      ),
    });
    expect(result.current.data).toMatchObject({
      activeViewId: "invoice-approvals",
      summary: { collectionsRate: 0 },
      invoices: [expect.objectContaining({ id: "invoice-a", amount: 0 })],
    });
    expect(result.current.status.state).toBe("live");
  });
});
