/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import webPackage from "../../package.json";
import { ConnectHostDrawer, configuredHostMcpEndpoint } from "./connect-host-drawer";
vi.mock("@/lib/platform/connected-ecosystem-client", () => ({ useConnectedEcosystem: () => ({ data: { estate: { bindings: [] } }, loading: false, error: null, refetch: vi.fn() }) }));
beforeEach(() => { vi.stubEnv("NEXT_PUBLIC_GATEWAY_URL", "https://gateway.spineworkspace.com"); vi.stubEnv("NEXT_PUBLIC_MCP_GATEWAY_URL", "https://mcp.spineworkspace.com/mcp"); });
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });
describe("Host connection boundary", () => {
  it("copies only the configured endpoint without local paths, keys or tenant defaults", async () => {
    vi.stubEnv("NEXT_PUBLIC_GATEWAY_URL", "https://gateway.test.spineworkspace.com");
    vi.stubEnv("NEXT_PUBLIC_MCP_GATEWAY_URL", "https://mcp.test.spineworkspace.com");
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    render(<ConnectHostDrawer open onOpenChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Copy server URL" }));
    expect(await screen.findByRole("button", { name: "Copied" })).toBeTruthy();
    expect(writeText).toHaveBeenCalledWith("https://mcp.test.spineworkspace.com/mcp");
    expect(document.body.textContent).not.toMatch(/\/Users\/|SPINEWORKSPACE_TENANT_ID|spine_live_|work_acme/);
  });
  it("does not report a failed clipboard copy as success", async () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockRejectedValue(new Error("denied")) } });
    render(<ConnectHostDrawer open onOpenChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Copy server URL" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Copied" })).toBeNull();
  });
  it.each(["http://remote.test", "https://user:secret@remote.test", "invalid"])("rejects invalid endpoint configuration %s", (value) => {
    vi.stubEnv("NEXT_PUBLIC_MCP_GATEWAY_URL", value);
    expect(configuredHostMcpEndpoint()).toBeNull();
  });
  it.each(["prod", "test"] as const)("build:%s supplies the canonical MCP endpoint independently from the API Gateway", (environment) => {
    const script = webPackage.scripts[`build:cf:${environment}`];
    const gateway = script.match(/(?:^| )NEXT_PUBLIC_GATEWAY_URL=([^ ]+)/)?.[1];
    const mcp = script.match(/(?:^| )NEXT_PUBLIC_MCP_GATEWAY_URL=([^ ]+)/)?.[1];
    expect(gateway).toBeTruthy(); expect(mcp).toBeTruthy();
    vi.stubEnv("NEXT_PUBLIC_GATEWAY_URL", gateway!);
    vi.stubEnv("NEXT_PUBLIC_MCP_GATEWAY_URL", mcp!);
    expect(configuredHostMcpEndpoint()).toBe(`https://mcp.${environment === "test" ? "test." : ""}spineworkspace.com/mcp`);
  });
  it.each(["https://gateway.spineworkspace.com", "https://gateway.test.spineworkspace.com"])("does not invent an MCP endpoint from API origin %s", (gateway) => {
    vi.stubEnv("NEXT_PUBLIC_GATEWAY_URL", gateway);
    vi.stubEnv("NEXT_PUBLIC_MCP_GATEWAY_URL", "");
    expect(configuredHostMcpEndpoint()).toBeNull();
  });
  it.each(["https://gateway.spineworkspace.com/mcp", "https://gateway.test.spineworkspace.com/mcp"])("rejects an API Gateway URL as the agent surface %s", (endpoint) => {
    vi.stubEnv("NEXT_PUBLIC_GATEWAY_URL", "");
    vi.stubEnv("NEXT_PUBLIC_MCP_GATEWAY_URL", endpoint);
    expect(configuredHostMcpEndpoint()).toBeNull();
  });
  it("keeps an unconfigured preview unavailable", () => {
    vi.stubEnv("NEXT_PUBLIC_GATEWAY_URL", "");
    vi.stubEnv("NEXT_PUBLIC_MCP_GATEWAY_URL", "");
    expect(configuredHostMcpEndpoint()).toBeNull();
  });
  it("rejects a production MCP endpoint in a TEST build", () => {
    vi.stubEnv("NEXT_PUBLIC_GATEWAY_URL", "https://gateway.test.spineworkspace.com");
    vi.stubEnv("NEXT_PUBLIC_MCP_GATEWAY_URL", "https://mcp.spineworkspace.com");
    expect(configuredHostMcpEndpoint()).toBeNull();
  });
  it("preserves an explicitly configured local preview MCP path", () => {
    vi.stubEnv("NEXT_PUBLIC_GATEWAY_URL", "http://localhost:8786");
    vi.stubEnv("NEXT_PUBLIC_MCP_GATEWAY_URL", "https://mcp.example.com/custom/mcp");
    expect(configuredHostMcpEndpoint()).toBe("https://mcp.example.com/custom/mcp");
  });

  it("rejects a TEST MCP endpoint in a production build", () => {
    vi.stubEnv("NEXT_PUBLIC_MCP_GATEWAY_URL", "https://mcp.test.spineworkspace.com/mcp");
    expect(configuredHostMcpEndpoint()).toBeNull();
  });
  it("keeps the canonical production MCP path", () => {
    vi.stubEnv("NEXT_PUBLIC_MCP_GATEWAY_URL", "https://mcp.spineworkspace.com/another-path");
    expect(configuredHostMcpEndpoint()).toBeNull();
  });

});
