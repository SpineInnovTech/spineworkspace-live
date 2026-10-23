// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DiscoverOnboarding } from "./discover-onboarding";
const navigation = vi.hoisted(() => ({ replace: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => navigation }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.clearAllMocks(); });
const choices = { availableWorkRoles: ["sales-rep", "personal"], workProfile: null };
function fillContext() {
  fireEvent.change(screen.getByRole("textbox", { name: "Organization or personal workspace" }), { target: { value: "Example organization" } });
  fireEvent.change(screen.getByRole("combobox", { name: "Industry" }), { target: { value: "saas" } });
}
describe("role-first onboarding", () => {
  it("keeps technical identifiers and MCP setup out of the first-run flow", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json({ ...choices, tenantName: "tenant-internal-42" }))
      .mockResolvedValueOnce(Response.json({ workProfile: { role: "sales-rep", projectionId: "sales", industry: "saas", organization: "My workspace" } }))
      .mockResolvedValueOnce(Response.json({ hosts: [], externalAccounts: [] })));
    render(<DiscoverOnboarding />);
    fireEvent.click(await screen.findByRole("radio", { name: "Sales Representative" }));
    expect(screen.queryByText(/tenant-internal-42/)).toBeNull();
    expect((screen.getByRole("textbox", { name: "Organization or personal workspace" }) as HTMLInputElement).value).toBe("");
    fillContext(); fireEvent.click(screen.getByRole("button", { name: "Save role and continue" }));
    await screen.findByRole("button", { name: "Continue to workspace" });
    expect(document.body.textContent).not.toMatch(/https:\/\/mcp\.|MCP URL|MCP endpoint|tenant-internal-42/);
    expect(screen.getByRole("link", { name: "Connect tools" }).getAttribute("href")).toBe("/platform/connected-ecosystem");
  });
  it("resumes a durable saved role after refresh without asking to save it again", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(Response.json({ ...choices,
      workProfile: { role: "sales-rep", industry: "saas", organization: "Example organization" } }))
      .mockResolvedValueOnce(Response.json({ hosts: [], externalAccounts: [] }));
    vi.stubGlobal("fetch", fetcher);
    render(<DiscoverOnboarding nextPath="/work/tasks" />);
    fireEvent.click(await screen.findByRole("button", { name: "Continue to workspace" }));
    expect(navigation.replace).toHaveBeenCalledWith("/work/tasks");
    expect(fetcher.mock.calls.every(([, init]) => !init?.method)).toBe(true);
  });
  it("preserves the intended view when the onboarding session expires", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({}, { status: 401 })));
    render(<DiscoverOnboarding nextPath="/work/domains/sales/accounts?filter=mine" />);
    await screen.findByRole("heading", { name: "Choose your work role" });
    await vi.waitFor(() => expect(navigation.replace).toHaveBeenCalledWith(
      "/login?next=%2Fwork%2Fdomains%2Fsales%2Faccounts%3Ffilter%3Dmine"
    ));
  });
  it("shows omitted report counts as unknown rather than claiming zero tools", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(Response.json(choices))
      .mockResolvedValueOnce(Response.json({ workProfile: { role: "personal", projectionId: "personal" } }))
      .mockResolvedValueOnce(Response.json({ hosts: [{ id: "grok", kind: "ai-agent", status: "discovered", mcpServers: null, skills: null, plugins: 2, agents: null }], externalAccounts: [] }));
    vi.stubGlobal("fetch", fetcher);
    render(<DiscoverOnboarding />);
    fireEvent.click(await screen.findByRole("radio", { name: "Personal Work" }));
    fillContext(); fireEvent.click(screen.getByRole("button", { name: "Save role and continue" }));
    await screen.findByText("2 plugins reported · Other tool counts are unknown.");
    expect(screen.queryByText(/0 MCP servers/)).toBeNull();
  });
  it("lets an authorized user open shared Settings while a host report is still pending", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(Response.json(choices))
      .mockResolvedValueOnce(Response.json({ workProfile: { role: "sales-rep", projectionId: "sales" } }))
      .mockImplementationOnce(() => new Promise(() => {}));
    vi.stubGlobal("fetch", fetcher);
    render(<DiscoverOnboarding nextPath="/profile" />);
    fireEvent.click(await screen.findByRole("radio", { name: "Sales Representative" }));
    fillContext(); fireEvent.click(screen.getByRole("button", { name: "Save role and continue" }));
    const continueButton = await screen.findByRole("button", { name: "Continue to workspace" });
    expect((continueButton as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(continueButton);
    expect(navigation.replace).toHaveBeenCalledWith("/profile");
  });
  it("does not discover or launch before the work profile is saved, then opens its role instead of a forbidden entry hint", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(Response.json(choices))
      .mockResolvedValueOnce(Response.json({ tenantId: "dynamic", workProfile: { role: "sales-rep", projectionId: "sales", industry: "saas", organization: "Example organization" }, next: "/work/domains/executive/company-overview" }))
      .mockResolvedValueOnce(Response.json({ hosts: [], externalAccounts: [] }));
    vi.stubGlobal("fetch", fetcher);
    render(<DiscoverOnboarding nextPath="/work/domains/executive/company-overview" />);
    await screen.findByRole("heading", { name: "Choose your work role" });
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "Continue to workspace" })).toBeNull();
    expect(screen.queryByRole("radio", { name: "Founder / Executive" })).toBeNull();
    const save = screen.getByRole("button", { name: "Save role and continue" });
    expect((save as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("radio", { name: "Sales Representative" }));
    expect((save as HTMLButtonElement).disabled).toBe(true);
    fillContext(); fireEvent.click(save);
    await screen.findByText("No host reports yet");
    expect(fetcher.mock.calls[1][0]).toBe("/api/onboarding/start-workspace");
    expect(JSON.parse(fetcher.mock.calls[1][1].body)).toEqual({ role: "sales-rep", industry: "saas", organization: "Example organization" });
    expect(fetcher.mock.calls[2][0]).toBe("/api/onboarding/host-discovery");
    fireEvent.click(screen.getByRole("button", { name: "Continue to workspace" }));
    expect(navigation.replace).toHaveBeenCalledWith("/work/domains/sales/dashboard");
  });
  it("keeps a save failure on the role step and never starts discovery", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(Response.json(choices))
      .mockResolvedValueOnce(Response.json({ error: "work_profile_not_saved" }, { status: 503 }));
    vi.stubGlobal("fetch", fetcher);
    render(<DiscoverOnboarding />);
    fireEvent.click(await screen.findByRole("radio", { name: "Sales Representative" }));
    fillContext(); fireEvent.click(screen.getByRole("button", { name: "Save role and continue" }));
    await screen.findByRole("alert");
    expect(screen.queryByText("No host reports yet")).toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(navigation.replace).not.toHaveBeenCalled();
  });
  it("distinguishes unreported registered hosts and an outage from successful connections", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(Response.json(choices))
      .mockResolvedValueOnce(Response.json({ workProfile: { role: "personal", projectionId: "personal" } }))
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(Response.json({ hosts: [{ id: "chatgpt", kind: "ai-agent", status: "declared", mcpServers: 0, plugins: 0, skills: 0, agents: 0 }], externalAccounts: [] }));
    vi.stubGlobal("fetch", fetcher);
    render(<DiscoverOnboarding />);
    fireEvent.click(await screen.findByRole("radio", { name: "Personal Work" }));
    fillContext(); fireEvent.click(screen.getByRole("button", { name: "Save role and continue" }));
    await screen.findByRole("alert");
    expect(screen.queryByText("No host reports yet")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Retry discovery" }));
    await screen.findByText("No host reports yet");
    await screen.findByText("Not reported");
    expect(screen.queryByText("Your environment is connected")).toBeNull();
  });

  it("shows a saved founder profile and reuses a reported connection", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(Response.json({ availableWorkRoles: ["founder"], workProfile: null }))
      .mockResolvedValueOnce(Response.json({ workProfile: { role: "founder", projectionId: "founderops" } }))
      .mockResolvedValueOnce(Response.json({ hosts: [{ id: "grok", kind: "ai-agent", status: "discovered", mcpServers: 1, skills: 0, plugins: 0, agents: 0 }], externalAccounts: [] }));
    vi.stubGlobal("fetch", fetcher);
    render(<DiscoverOnboarding />);
    fireEvent.click(await screen.findByRole("radio", { name: "Founder / Executive" }));
    fillContext();
    fireEvent.click(screen.getByRole("button", { name: "Save role and continue" }));
    expect(await screen.findByRole("heading", { name: "This account already has a host connection" })).toBeTruthy();
    expect(screen.getByText(/Your work profile is saved/)).toBeTruthy();
    expect(screen.getByText(/Your existing connections are available to reuse/)).toBeTruthy();
  });
});
