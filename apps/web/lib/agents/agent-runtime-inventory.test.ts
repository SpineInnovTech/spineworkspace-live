import { describe, expect, it } from "vitest";

import {
  catalogInventorySummary,
  resolveAgentRuntimeBinding,
  UI_CORE_AGENT_COUNT,
} from "./agent-runtime-inventory";

describe("agent-runtime-inventory", () => {
  it("locks seven UI core agents and reconciles Twin vs Hermes Cognition", () => {
    const summary = catalogInventorySummary();
    expect(summary.uiCore).toBe(UI_CORE_AGENT_COUNT);
    expect(summary.domainSpecialists).toBe(18);
    expect(summary.taskSubagents).toBe(4);
    expect(summary.totalCatalog).toBe(29);
    expect(summary.routeProfiles).toHaveLength(7);

    const twin = resolveAgentRuntimeBinding("spine-twin");
    expect(twin.runtimeActorId).toBe("hermes-agent");
    expect(twin.twinFacing).toBe(true);

    const cognition = resolveAgentRuntimeBinding("hermes");
    expect(cognition.runtimeActorId).toBe("hermes-cognition");
    expect(cognition.twinFacing).toBe(false);
  });
});
