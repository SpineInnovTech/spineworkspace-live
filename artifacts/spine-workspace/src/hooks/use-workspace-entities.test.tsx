// @vitest-environment jsdom
import React from "react";
import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ProjectionDataProvider } from "@/lib/hooks/use-hydrate-projection";
import { useWorkspaceEntities, useWorkspaceEntitiesBatch } from "./use-workspace-entities";

describe("use-workspace-entities", () => {
  afterEach(() => {
    cleanup();
    delete (window as any).__WORKBENCH_QA_MODE__;
    delete (window as any).__WORKBENCH_ENTITIES__;
  });

  const mockPayload: any = {
    workbench: {
      workspace_id: "ws-test",
      tenant_id: "tenant-test",
      composed_at: "2026-10-22T00:00:00Z",
      entities: {
        account_master: [
          { id: "acc-1", name: "Acme Corp", entity_type: "account_master" },
          { id: "acc-2", name: "Beta LLC", entity_type: "account_master" },
        ],
        contact: [
          { id: "cnt-1", name: "Alice", entity_type: "contact" },
        ],
      },
      signals: [],
      capabilities: [],
      timeline: [],
      relationships: [],
      readiness: { overall_state: "ready", overall_score: 100 },
      governance: {},
      actions: [],
      knowledge: {},
      twinContext: { recent_proposals: [] },
      provenance: {},
    },
  };

  it("reads authorized entities from ProjectionDataProvider context", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ProjectionDataProvider payload={mockPayload} projectionId="account-success">
        {children}
      </ProjectionDataProvider>
    );

    const { result } = renderHook(() => useWorkspaceEntities("account_master"), { wrapper });
    expect(result.current.data).toHaveLength(2);
    expect(result.current.data[0]).toMatchObject({ id: "acc-1", name: "Acme Corp" });
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it("reads batch entities from ProjectionDataProvider context", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ProjectionDataProvider payload={mockPayload} projectionId="account-success">
        {children}
      </ProjectionDataProvider>
    );

    const { result } = renderHook(
      () => useWorkspaceEntitiesBatch(["account_master", "contact", "missing_entity"]),
      { wrapper }
    );
    expect(result.current.data.account_master).toHaveLength(2);
    expect(result.current.data.contact).toHaveLength(1);
    expect(result.current.data.missing_entity).toEqual([]);
    expect(result.current.isLoading).toBe(false);
  });

  it("serves QA entities when in QA mode", () => {
    (window as any).__WORKBENCH_QA_MODE__ = true;
    (window as any).__WORKBENCH_ENTITIES__ = {
      account_master: [{ id: "qa-1", name: "QA Corp" }],
    };

    const { result } = renderHook(() => useWorkspaceEntities("account_master"));
    expect(result.current.data).toEqual([{ id: "qa-1", name: "QA Corp" }]);
  });

  it("returns empty dataset without throwing when outside ProjectionDataProvider", () => {
    const { result } = renderHook(() => useWorkspaceEntities("account_master"));
    expect(result.current.data).toEqual([]);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
  });
});
