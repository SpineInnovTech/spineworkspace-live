import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { SHARED_HOSTS } from "./hosts";

const manifest = JSON.parse(
  readFileSync(resolve(__dirname, "../../../config/runtime-ownership.json"), "utf8"),
) as {
  previewServices: string[];
  hosts: Array<{ hostname: string; declaredOwner: string; productionRuntime: string }>;
};

describe("runtime ownership", () => {
  it("attributes the public MCP host to the connector worker, not the pool", () => {
    const host = SHARED_HOSTS.find((entry) => entry.hostname === "mcp.spineworkspace.com");
    expect(host?.owner).toBe("services/mcp-connector");
    const recorded = manifest.hosts.find((entry) => entry.hostname === "mcp.spineworkspace.com");
    expect(recorded?.declaredOwner).toBe("services/mcp-connector");
    expect(recorded?.productionRuntime).toBe("spineworkspace-mcp-connector");
  });

  it("keeps preview on marketing, web, and the gateway stand-in", () => {
    expect(manifest.previewServices).toEqual(["web", "marketing", "gateway"]);
  });
});
