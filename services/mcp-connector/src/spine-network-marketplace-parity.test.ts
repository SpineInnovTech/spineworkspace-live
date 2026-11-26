import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS, INTERNAL_CONTINUITY_BRIDGE_TOOL_DEFINITIONS } from "./continuity-bridge";

const root = (relative: string) =>
  JSON.parse(readFileSync(fileURLToPath(new URL(relative, import.meta.url).href), "utf8"));

describe("Spine Network unified marketplace distribution", () => {
  const listing = root("../../../marketplace/apps/iw-spine-network.json") as {
    name: string; id: string; tools: string[];
  };
  const server = root("../tool-manifest.json") as { name: string; tools: Array<{name: string}> };

  it("offers one Spine Network marketplace product using the existing technical id", () => {
    expect(listing.name).toBe("Spine Network");
    expect(listing.id).toBe("iw-spine-network");
    expect(server.name).toBe("iw-spine-network");
  });

  it("has exact 29-tool parity with the governed remote MCP surface", () => {
    const canonical = PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS.map((tool) => tool.name);
    const listed = listing.tools.map((name) => name.replace(/^spineworkspace\./, ""));
    expect(canonical).toHaveLength(29);
    expect(server.tools.map((tool) => tool.name)).toEqual(canonical);
    expect(listed).toEqual(canonical);
    expect(new Set(listed).size).toBe(listed.length);
  });

  it("does not accidentally publish privileged internal Bridge/provider tools", () => {
    const listed = new Set(listing.tools.map((name) => name.replace(/^spineworkspace\./, "")));
    const internal = INTERNAL_CONTINUITY_BRIDGE_TOOL_DEFINITIONS.map((tool) => tool.name);
    expect(internal).toContain("fetch_secret_refs");
    for (const tool of internal) expect(listed.has(tool)).toBe(false);
  });
});
