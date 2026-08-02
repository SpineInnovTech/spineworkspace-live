import { describe, it, expect } from "vitest";
import { Orchestrator, createOrchestrator } from "./index";

describe("Orchestrator", () => {
  it("creates orchestrator with config", () => {
    const orch = createOrchestrator({
      tenant_id: "test",
      max_concurrent_executions: 10,
      default_timeout_ms: 30000,
      governance_policies: [],
    });
    expect(orch).toBeInstanceOf(Orchestrator);
  });

  it("resolves execution plan", async () => {
    const orch = createOrchestrator({
      tenant_id: "test",
      max_concurrent_executions: 10,
      default_timeout_ms: 30000,
      governance_policies: [],
    });
    const plan = await orch.resolve(
      { capability: "test.capability", arguments: {}, context: { tenant_id: "test", user_id: "user-1", role: "user", tier: "pro", connected_sources: [], allowed_entity_types: [] } },
      { tenant_id: "test", user_id: "user-1", role: "user", tier: "pro", connected_sources: [], allowed_entity_types: [] }
    );
    expect(plan).toHaveProperty("id");
    expect(plan.tenant_id).toBe("test");
    expect(plan.capability).toBe("test.capability");
  });

  it("executes a plan", async () => {
    const orch = createOrchestrator({
      tenant_id: "test",
      max_concurrent_executions: 10,
      default_timeout_ms: 30000,
      governance_policies: [],
    });
    const plan = await orch.resolve(
      { capability: "test.capability", arguments: {}, context: { tenant_id: "test", user_id: "user-1", role: "user", tier: "pro", connected_sources: [], allowed_entity_types: [] } },
      { tenant_id: "test", user_id: "user-1", role: "user", tier: "pro", connected_sources: [], allowed_entity_types: [] }
    );
    const result = await orch.execute(plan.id);
    expect(result.status).toBe("completed");
    expect(result.completed_at).toBeDefined();
  });

  it("lists executions by tenant", async () => {
    const orch = createOrchestrator({
      tenant_id: "test",
      max_concurrent_executions: 10,
      default_timeout_ms: 30000,
      governance_policies: [],
    });
    await orch.resolve(
      { capability: "test.capability", arguments: {}, context: { tenant_id: "test", user_id: "user-1", role: "user", tier: "pro", connected_sources: [], allowed_entity_types: [] } },
      { tenant_id: "test", user_id: "user-1", role: "user", tier: "pro", connected_sources: [], allowed_entity_types: [] }
    );
    const list = orch.listExecutions("test");
    expect(list.length).toBe(1);
  });
});
