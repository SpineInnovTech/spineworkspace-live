import { describe, it, expect } from "vitest";
import {
  BRIDGE_DISTRIBUTION_PROFILES,
  toolsForDistributionProfile,
  scopesForDistributionProfile,
  hasContinuityBridgeToolScope,
} from "./oauth-scopes";
import {
  INTERNAL_CONTINUITY_BRIDGE_TOOL_DEFINITIONS,
  PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS,
} from "../continuity-bridge";

const ALL_BRIDGE_TOOLS = [
  "get_my_continuity",
  "get_active_context",
  "get_my_focus",
  "get_context",
  "get_changes",
  "get_related",
  "get_history",
  "get_commitments",
  "get_decisions",
  "get_permitted_memory",
  "get_relevant_knowledge",
  "ask_twin",
  "assign_twin",
  "get_prepared_work",
  "get_available_actions",
  "prepare_action",
  "get_action_plan",
  "approve_action",
  "store_in_spine",
  "project_context",
  "relay_state",
  "handoff_agent",
  "delegate_action",
];

const PUBLIC_PROFILES = ["chatgpt", "claude", "perplexity"] as const;

describe("Continuity Bridge distribution profiles", () => {
  it("publishes exactly the 19 semantic Spine tools", () => {
    expect(PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS).toHaveLength(19);
    expect(PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS.map((tool) => tool.name)).toEqual(
      ALL_BRIDGE_TOOLS.slice(0, 19)
    );
    for (const tool of PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS) {
      expect(tool.annotations?.title).toEqual(expect.any(String));
      expect(tool.annotations?.readOnlyHint).toEqual(expect.any(Boolean));
      expect(tool.annotations?.destructiveHint).toEqual(expect.any(Boolean));
    }
    expect(INTERNAL_CONTINUITY_BRIDGE_TOOL_DEFINITIONS).toHaveLength(4);
  });

  it("exposes the same exact 19 semantic tools for every marketplace profile", () => {
    for (const profile of PUBLIC_PROFILES) {
      const tools = toolsForDistributionProfile(
        profile,
        ALL_BRIDGE_TOOLS.map((name) => ({ name }))
      );
      expect(tools.map((tool: any) => tool.name)).toEqual(ALL_BRIDGE_TOOLS.slice(0, 19));
      expect(BRIDGE_DISTRIBUTION_PROFILES[profile].allowed).toEqual(ALL_BRIDGE_TOOLS.slice(0, 19));
    }
  });

  it("keeps internal profile access to all 23 canonical bridge tools", () => {
    const tools = toolsForDistributionProfile(
      "internal",
      ALL_BRIDGE_TOOLS.map((name) => ({ name }))
    );
    expect(tools).toHaveLength(ALL_BRIDGE_TOOLS.length);
  });

  it("hides only internal continuity operations from marketplace profiles", () => {
    const tools = toolsForDistributionProfile(
      "chatgpt",
      ALL_BRIDGE_TOOLS.map((name) => ({ name }))
    );
    const exposed = new Set(tools.map((tool: any) => tool.name));

    for (const tool of ALL_BRIDGE_TOOLS.slice(19)) {
      expect(exposed.has(tool)).toBe(false);
    }
  });

  it("continues to require continuity:approve for approve_action under public scopes", () => {
    const scopes = scopesForDistributionProfile("chatgpt");
    expect(hasContinuityBridgeToolScope("approve_action", scopes.join(" "))).toBe(true);
    expect(hasContinuityBridgeToolScope("approve_action", "continuity:read")).toBe(false);
  });

  it("continues to require both continuity:write and context:share for delegate_action", () => {
    const publicScopes = scopesForDistributionProfile("chatgpt");
    expect(hasContinuityBridgeToolScope("delegate_action", publicScopes.join(" "))).toBe(false);
    expect(hasContinuityBridgeToolScope("delegate_action", "continuity:write context:share")).toBe(
      true
    );
  });
});
