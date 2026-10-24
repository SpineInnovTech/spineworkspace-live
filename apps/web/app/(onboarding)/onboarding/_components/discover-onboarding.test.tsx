// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DiscoverOnboarding } from "./discover-onboarding";
const navigation = vi.hoisted(() => ({ replace: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => navigation }));
vi.mock("@/components/projections/host-estate-panel", () => ({ HostEstatePanel: () => <section>Verified host status</section> }));
vi.mock("./connect-step", () => ({ ConnectStep: ({ onError }: { onError: (error: string) => void }) => <button onClick={() => onError("Connections are unavailable")}>Simulate connection outage</button> }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.clearAllMocks(); });
const workProfile = { role: "sales-rep", projectionId: "sales" };
describe("connection-only onboarding", () => {
  it("uses entry context without asking for role or technical setup", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(Response.json({ workProfile: null, tenantName: "tenant-internal-42" })).mockResolvedValueOnce(Response.json({ workProfile }));
    vi.stubGlobal("fetch", fetcher);
    render(<DiscoverOnboarding entryDomain="sales" nextPath="/work/domains/sales/accounts?filter=mine" />);
    const enter = await screen.findByRole("button", { name: "Continue to workspace" });
    for (const role of ["radio", "textbox", "combobox"] as const) expect(screen.queryByRole(role)).toBeNull();
    expect(document.body.textContent).not.toMatch(/tenant-internal-42|MCP URL|https:\/\/mcp\./);
    expect(JSON.parse(fetcher.mock.calls[1][1].body)).toEqual({ entryDomain: "sales" });
    fireEvent.click(enter);
    expect(navigation.replace).toHaveBeenCalledWith("/work/domains/sales/accounts?filter=mine");
  });
  it("resumes a durable profile without rewriting it", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ workProfile })); vi.stubGlobal("fetch", fetcher);
    render(<DiscoverOnboarding nextPath="/profile" />);
    fireEvent.click(await screen.findByRole("button", { name: "Continue to workspace" }));
    expect(navigation.replace).toHaveBeenCalledWith("/profile"); expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it("preserves a different requested domain for its server authorization gate", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ workProfile })));
    render(<DiscoverOnboarding entryDomain="finance" nextPath="/work/domains/finance/dashboard?scope=team&team=t1" />);
    fireEvent.click(await screen.findByRole("button", { name: "Continue to workspace" }));
    expect(navigation.replace).toHaveBeenCalledWith("/work/domains/finance/dashboard?scope=team&team=t1");
  });
  it("keeps optional connection outages from blocking entry", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ workProfile })));
    render(<DiscoverOnboarding entryDomain="sales" nextPath="/work" />);
    fireEvent.click(await screen.findByRole("button", { name: "Simulate connection outage" })); await screen.findByRole("alert");
    fireEvent.click(screen.getByRole("button", { name: "Continue to workspace" })); expect(navigation.replace).toHaveBeenCalledWith("/work");
  });
  it("preserves intended view through session expiry", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({}, { status: 401 })));
    render(<DiscoverOnboarding entryDomain="sales" nextPath="/work/domains/sales/accounts?filter=mine" />);
    await vi.waitFor(() => expect(navigation.replace).toHaveBeenCalledWith("/login?next=%2Fwork%2Fdomains%2Fsales%2Faccounts%3Ffilter%3Dmine"));
  });
  it("does not enter when membership denies the domain", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json({ workProfile: null })).mockResolvedValueOnce(Response.json({ error: "domain_access_denied" }, { status: 403 })));
    render(<DiscoverOnboarding entryDomain="finance" />); await screen.findByRole("alert");
    expect(screen.queryByRole("button", { name: "Continue to workspace" })).toBeNull(); expect(navigation.replace).not.toHaveBeenCalled();
  });
  it("offers domain choice for an unscoped legacy entry", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ workProfile: null })); vi.stubGlobal("fetch", fetcher);
    render(<DiscoverOnboarding />); await screen.findByRole("alert");
    expect(screen.getByRole("link", { name: "Choose another domain" }).getAttribute("href")).toContain("/choose-domain?"); expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
