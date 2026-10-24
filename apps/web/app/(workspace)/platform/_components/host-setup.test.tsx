// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HostSetup } from "./host-setup";
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
describe("guided host setup", () => {
  it("uses the current descriptor, separates authorization and keeps technical details folded", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ host: "chatgpt", auth: "oauth2", mcp_url: "https://gateway.spineworkspace.com/mcp" }));
    vi.stubGlobal("fetch", fetcher);
    render(<HostSetup />);
    const link = await screen.findByRole("link", { name: "Open ChatGPT" });
    expect(link.getAttribute("href")).toBe("https://chatgpt.com/");
    expect(fetcher).toHaveBeenCalledWith("/api/platform/connectors/chatgpt", expect.objectContaining({ credentials: "include", cache: "no-store" }));
    expect(document.querySelector("details")?.open).toBe(false);
    expect(screen.getByText(/Signing into the workspace and authorizing a host are separate/i)).toBeDefined();
    fireEvent.click(link);
    expect(screen.queryByText("Connected")).toBeNull();
  });
  it.each(["javascript:alert(1)", "https://token@evil.example/mcp", null])("rejects unusable descriptor URLs (%s)", async mcp_url => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ host: "chatgpt", auth: "oauth2", mcp_url })));
    render(<HostSetup />);
    expect(await screen.findByText(/Host setup is unavailable/i)).toBeDefined();
    expect(screen.queryByRole("link", { name: "Open ChatGPT" })).toBeNull();
    expect(document.body.textContent).not.toContain("evil.example");
  });
  it("keeps a denied service unavailable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({}, { status: 403 })));
    render(<HostSetup />);
    expect(await screen.findByText(/Host setup is unavailable/i)).toBeDefined();
    expect(screen.queryByRole("button", { name: "Copy server URL" })).toBeNull();
  });
});
