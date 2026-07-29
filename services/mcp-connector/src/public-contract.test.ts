import { describe, it, expect } from "vitest";
import {
  PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS,
  CONTINUITY_BRIDGE_TOOL_DEFINITIONS,
  INTERNAL_CONTINUITY_BRIDGE_TOOL_DEFINITIONS,
} from "./continuity-bridge";

/**
 * Publication guard for IW-Spine-Network MCP.
 *
 * The public MCP surface must be EXACTLY the 19 IW Spine Tools from
 * docs/architecture/IMPLEMENTATION_CONTRACT_v1.1.md §6 — no more, no fewer, and
 * never an internal tool. These assertions are what make the public marketplace
 * listing truthful, so they must fail loudly if the surface drifts.
 */
const CANONICAL_19 = [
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
] as const;

const names = (tools: Array<{ name: string }>) => tools.map((t) => t.name);

describe("public MCP contract — exactly the 19 IW Spine Tools", () => {
  it("exposes exactly 19 tools", () => {
    expect(PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS).toHaveLength(19);
  });

  it("matches the canonical names in contract order", () => {
    expect(names(PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS)).toEqual([...CANONICAL_19]);
  });

  it("has no duplicate tool names", () => {
    const n = names(PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS);
    expect(new Set(n).size).toBe(n.length);
  });

  it("is the surface the MCP endpoint serves (back-compat export is the public set)", () => {
    expect(names(CONTINUITY_BRIDGE_TOOL_DEFINITIONS)).toEqual([...CANONICAL_19]);
  });

  it("never leaks an internal tool into the public surface", () => {
    const publicNames = new Set(names(PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS));
    for (const internal of names(INTERNAL_CONTINUITY_BRIDGE_TOOL_DEFINITIONS)) {
      expect(publicNames.has(internal)).toBe(false);
    }
  });

  it("annotates every public tool (required by marketplace review)", () => {
    for (const tool of PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS) {
      const a = (tool as { annotations?: Record<string, unknown> }).annotations;
      expect(a, `${tool.name} is missing annotations`).toBeDefined();
      expect(
        typeof a?.readOnlyHint === "boolean" || typeof a?.destructiveHint === "boolean",
        `${tool.name} needs readOnlyHint or destructiveHint`
      ).toBe(true);
    }
  });

  it("gives every public tool a description", () => {
    for (const tool of PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS) {
      expect(tool.description, `${tool.name} is missing a description`).toBeTruthy();
    }
  });
});
