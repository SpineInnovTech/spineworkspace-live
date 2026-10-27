/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { ConnectHostDrawer, configuredHostMcpEndpoint } from "./connect-host-drawer";
vi.mock("@/lib/platform/connected-ecosystem-client", () => ({ useConnectedEcosystem: () => ({ data: { estate: { bindings: [] } }, loading: false, error: null, refetch: vi.fn() }) }));
beforeEach(() => { vi.stubEnv("NEXT_PUBLIC_GATEWAY_URL", "https://gateway.spineworkspace.com"); vi.stubEnv("NEXT_PUBLIC_MCP_GATEWAY_URL", ""); });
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
  it("derives TEST from the build's configured gateway without falling through to production", () => {
    vi.stubEnv("NEXT_PUBLIC_GATEWAY_URL", "https://gateway.test.spineworkspace.com");
    expect(configuredHostMcpEndpoint()).toBe("https://gateway.test.spineworkspace.com/mcp");
  });
  it("keeps an unconfigured preview unavailable", () => {
    vi.stubEnv("NEXT_PUBLIC_GATEWAY_URL", "");
    expect(configuredHostMcpEndpoint()).toBeNull();
  });
  it("rejects a production MCP endpoint in a TEST build", () => {
    vi.stubEnv("NEXT_PUBLIC_GATEWAY_URL", "https://gateway.test.spineworkspace.com");
    vi.stubEnv("NEXT_PUBLIC_MCP_GATEWAY_URL", "https://mcp.spineworkspace.com");
    expect(configuredHostMcpEndpoint()).toBeNull();
  });
  it("preserves an explicitly configured MCP path", () => {
    vi.stubEnv("NEXT_PUBLIC_MCP_GATEWAY_URL", "https://mcp.example.com/custom/mcp");
    expect(configuredHostMcpEndpoint()).toBe("https://mcp.example.com/custom/mcp");
  });

});
