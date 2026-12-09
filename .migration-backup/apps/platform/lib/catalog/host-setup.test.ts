import { describe, expect, it } from "vitest";
import { getHostSetup, hostMcpEndpoint } from "./host-setup";

const endpoint = "https://mcp.spineworkspace.com/mcp";

describe("direct host setup", () => {
  it("accepts only HTTPS origin or the MCP endpoint without credentials or query parameters", () => {
    expect(hostMcpEndpoint("https://mcp.spineworkspace.com/")).toBe(endpoint);
    expect(hostMcpEndpoint(`${endpoint}/`)).toBe(endpoint);
    for (const input of [`${endpoint}?token=test`, `${endpoint}#test`, "https://user@mcp.spineworkspace.com", "https://mcp.spineworkspace.com/oauth", "http://mcp.spineworkspace.com", "not a URL"]) {
      expect(hostMcpEndpoint(input)).toBeNull();
    }
  });

  it("uses host-specific configuration and a token-free Cursor installer", () => {
    const cursor = getHostSetup("cursor", endpoint);
    const install = new URL(cursor?.installUrl ?? "");
    expect(install.origin + install.pathname).toBe("https://cursor.com/en/install-mcp");
    expect(install.searchParams.get("name")).toBe("spine-network");
    expect(JSON.parse(atob(install.searchParams.get("config") ?? ""))).toEqual({ url: endpoint });
    expect(getHostSetup("codex", endpoint)?.snippet).toBe(`[mcp_servers.spine-network]\nurl = "${endpoint}"`);
    expect(getHostSetup("opencode", endpoint)?.snippet).toContain('"type": "remote"');
    expect(getHostSetup("claude-desktop", endpoint)?.snippet).toBeUndefined();
  });

  it("fails closed for hosts without documented setup and for invalid endpoints", () => {
    for (const host of ["gh-cli", "unknown", "constructor", "__proto__"]) expect(getHostSetup(host, endpoint)).toBeNull();
    expect(getHostSetup("cursor", `${endpoint}?authKey=invalid`)).toBeNull();
  });
});
