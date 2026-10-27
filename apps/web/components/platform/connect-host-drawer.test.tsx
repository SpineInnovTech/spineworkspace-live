/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { ConnectHostDrawer } from "./connect-host-drawer";
const mocks = vi.hoisted(() => ({ ecosystem: vi.fn(), refetch: vi.fn() }));
vi.mock("@/lib/platform/connected-ecosystem-client", () => ({ useConnectedEcosystem: mocks.ecosystem }));
beforeEach(() => { vi.stubEnv("NEXT_PUBLIC_GATEWAY_URL", "https://gateway.spineworkspace.com"); vi.stubEnv("NEXT_PUBLIC_MCP_GATEWAY_URL", "https://mcp.spineworkspace.com/mcp"); mocks.ecosystem.mockReturnValue({ data: { estate: { bindings: [] } }, loading: false, error: null, refetch: mocks.refetch }); });
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllEnvs(); });

describe("ConnectHostDrawer", () => {
  it("starts unverified and exposes the host-owned connection flow", () => {
    render(<ConnectHostDrawer open onOpenChange={() => {}} />);
    expect(screen.getByText("Not verified")).toBeTruthy();
    expect(screen.getByRole("button", { name: "ChatGPT" }).querySelector("img")?.getAttribute("src")).toBe("/images/hosts/openai.svg");
    expect(screen.getByRole("link", { name: "Open ChatGPT" }).getAttribute("href")).toBe("https://chatgpt.com");
    expect(screen.getByLabelText("Server URL").getAttribute("value")).toBe("https://mcp.spineworkspace.com/mcp");
    expect(document.body.textContent).not.toMatch(/work_acme|work_security|res_7f8|Today,|Dual-Funnel|Bearer|tenant_spineworkspace/);
    expect(screen.queryByRole("button", { name: /Authorize Host|Disconnect|Canary/ })).toBeNull();
  });
  it("shows a verified binding only for the selected host's observed verified binding", () => {
    mocks.ecosystem.mockReturnValue({ data: { estate: { bindings: [{ status: "verified", hosts: ["claude"] }, { status: "revoked", hosts: ["chatgpt"] }] } }, loading: false, error: null, refetch: mocks.refetch });
    render(<ConnectHostDrawer open onOpenChange={() => {}} />);
    expect(screen.getByText("Not verified")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Claude" }));
    expect(screen.getByText("Binding verified")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("A verified binding is reported for this host.");
  });
  it("does not use caller-provided tenant metadata as authorization or a copied credential", () => {
    render(<ConnectHostDrawer open onOpenChange={() => {}} tenantId="other-tenant" organizationId="other-org" workspaceId="other-workspace" accountId="private-account" />);
    expect(document.body.textContent).not.toMatch(/other-tenant|other-org|other-workspace|private-account/);
    expect(screen.getByText("Not verified")).toBeTruthy();
  });
  it("preserves unavailable status and retries the real estate source", () => {
    mocks.ecosystem.mockReturnValue({ data: {}, loading: false, error: new Error("offline"), refetch: mocks.refetch });
    render(<ConnectHostDrawer open onOpenChange={() => {}} />);
    expect(screen.getByRole("status").textContent).toBe("Connection status is unavailable.");
    expect(screen.getByText("Unavailable")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Refresh connection status" }));
    expect(mocks.refetch).toHaveBeenCalledOnce();
  });
  it("uses neutral host icons when no verified local brand asset is available", () => {
    render(<ConnectHostDrawer open onOpenChange={() => {}} />);
    for (const name of ["Cursor", "Devin", "Windsurf", "Other MCP client"]) {
      const host = screen.getByRole("button", { name });
      expect(host.querySelector("img")).toBeNull();
      expect(host.querySelector("svg")).toBeTruthy();
    }
  });
  it("replaces a failed local logo with a neutral icon", () => {
    render(<ConnectHostDrawer open onOpenChange={() => {}} />);
    const host = screen.getByRole("button", { name: "ChatGPT" });
    fireEvent.error(host.querySelector("img")!);
    expect(host.querySelector("img")).toBeNull();
    expect(host.querySelector("svg")).toBeTruthy();
  });

});
