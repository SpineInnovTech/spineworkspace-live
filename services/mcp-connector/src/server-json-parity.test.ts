import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS } from "./continuity-bridge";

// MCP-01: the published server.json manifest must advertise exactly the
// 29 ratified public tools — no fewer, no internal tools leaked.
describe("server.json manifest parity", () => {
  const manifest = JSON.parse(
    readFileSync(fileURLToPath(new URL("../tool-manifest.json", import.meta.url).toString()), "utf8"),
  ) as { tools: { name: string; description?: string }[] };

  it("lists exactly the 29 ratified public tools (ADR-2026-09-27-02)", () => {
    expect(manifest.tools).toHaveLength(29);
    expect(manifest.tools.map((t) => t.name).sort()).toEqual(
      PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS.map((t) => t.name).sort(),
    );
  });

  it("carries a description for every published tool", () => {
    for (const tool of manifest.tools) {
      expect(tool.description, tool.name).toBeTruthy();
    }
  });
});
