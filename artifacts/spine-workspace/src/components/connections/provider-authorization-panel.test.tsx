/** @vitest-environment jsdom */
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ProviderAuthorizationPanel } from "./provider-authorization-panel";

const mock = vi.hoisted(() => ({
  identity: { status: "authenticated", user: { userId: "private-user-a", tenantId: "private-tenant-a", workspaceId: "private-workspace-a" }, refreshIdentity: vi.fn() } as any,
  query: "",
}));
vi.mock("@/lib/hooks/use-authenticated-user", () => ({ useAuthenticatedUser: () => mock.identity }));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(mock.query) }));

const provider = (status = "not_connected", providerKey = "notion", name = "Notion") => ({ providerKey, name, status });
const list = (...providers: ReturnType<typeof provider>[]) => Response.json({ providers });
const authorize = () => Response.json({ status: "authorization_required", authorizationUrl: "https://vercel.com/connect/authorize?state=opaque" });
const deferred = () => {
  let resolve!: (response: Response) => void;
  const promise = new Promise<Response>((done) => { resolve = done; });
  return { promise, resolve };
};

beforeEach(() => {
  mock.identity = { status: "authenticated", user: { userId: "private-user-a", tenantId: "private-tenant-a", workspaceId: "private-workspace-a" }, refreshIdentity: vi.fn().mockResolvedValue(undefined) };
  mock.query = "";
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.clearAllMocks(); });

describe("customer provider authorization", () => {
  it("waits for verified workspace context instead of fetching another user's connections", () => {
    const fetcher = vi.fn(); vi.stubGlobal("fetch", fetcher);
    mock.identity = { ...mock.identity, status: "loading", user: null };
    const view = render(<ProviderAuthorizationPanel />);
    expect(screen.getByRole("status").textContent).toContain("Checking your workspace");
    expect(fetcher).not.toHaveBeenCalled();
    mock.identity = { ...mock.identity, status: "unauthenticated" };
    view.rerender(<ProviderAuthorizationPanel />);
    expect(screen.getByRole("link", { name: "Sign in to manage your connections." }).getAttribute("href")).toContain("/login?next=");
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("asks for a workspace when membership context is incomplete", () => {
    const fetcher = vi.fn(); vi.stubGlobal("fetch", fetcher);
    mock.identity.user.workspaceId = null;
    render(<ProviderAuthorizationPanel />);
    expect(screen.getByRole("link", { name: "Choose your workspace" }).getAttribute("href")).toBe("/onboarding");
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("uses only the returned registry and shows truthful states without exposing private fields", async () => {
    const fetcher = vi.fn().mockResolvedValue(list(
      provider("not_connected", "notes", "Notes"), provider("authorization_required", "docs", "Docs"),
      provider("connected", "tasks", "Tasks"), provider("disabled", "files", "Files"),
      provider("unavailable", "mail", "Mail"), provider("error", "calendar", "Calendar"),
    )); vi.stubGlobal("fetch", fetcher);
    render(<ProviderAuthorizationPanel />);
    expect(await screen.findByText("Available")).toBeTruthy();
    expect(screen.getByText("Authorization required")).toBeTruthy();
    expect(screen.getByText("Disconnected")).toBeTruthy();
    expect(screen.getAllByText("Unavailable")).toHaveLength(2);
    expect(screen.getByText("Provider authorized; workspace sync not enabled yet.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Connect Notes" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Reconnect Docs" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Disconnect Tasks" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Reconnect Files" })).toBeTruthy();
    expect(document.body.textContent).not.toContain("Notion");
    expect(document.body.textContent).not.toMatch(/private-user|private-tenant|private-workspace|raw scope/);
    expect(screen.getByText(/read and update content/)).toBeTruthy();
    expect(fetcher).toHaveBeenCalledWith("/api/connect/providers", expect.objectContaining({ credentials: "same-origin", cache: "no-store" }));
  });

  it("does not substitute a static provider when the registry is empty", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(list()));
    render(<ProviderAuthorizationPanel />);
    expect(await screen.findByText("No providers are available to connect yet. Check again later.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Connect Notion/ })).toBeNull();
  });

  it("starts authorization using only the registry key and never claims connection from the URL", async () => {
    const next = deferred();
    const fetcher = vi.fn().mockResolvedValueOnce(list(provider())).mockReturnValueOnce(next.promise);
    const navigate = vi.fn(); vi.stubGlobal("fetch", fetcher);
    render(<ProviderAuthorizationPanel navigateToAuthorization={navigate} />);
    fireEvent.click(await screen.findByRole("button", { name: "Connect Notion" }));
    expect(await screen.findByText("Authorizing")).toBeTruthy();
    expect(screen.getByText("Preparing provider authorization…")).toBeTruthy();
    const request = fetcher.mock.calls[1];
    expect(request[0]).toBe("/api/connect/authorize");
    expect(request[1]).toMatchObject({ method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" } });
    expect(JSON.parse(request[1].body)).toEqual({ providerKey: "notion" });
    await act(async () => next.resolve(authorize()));
    expect(navigate).toHaveBeenCalledWith("https://vercel.com/connect/authorize?state=opaque");
    expect(screen.getByRole("link", { name: "Continue to provider" })).toBeTruthy();
    expect(screen.queryByText("Provider authorized")).toBeNull();
  });

  it.each(["http://vercel.com/authorize", "https://user:secret@vercel.com/authorize", "javascript:alert(1)"])("rejects malformed authorization destination %s", async (authorizationUrl) => {
    const navigate = vi.fn();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(list(provider())).mockResolvedValueOnce(Response.json({ status: "authorization_required", authorizationUrl })));
    render(<ProviderAuthorizationPanel navigateToAuthorization={navigate} />);
    fireEvent.click(await screen.findByRole("button", { name: "Connect Notion" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();
    expect(screen.queryByRole("link", { name: "Continue to provider" })).toBeNull();
  });

  it.each([401, 403])("stops on authorization denial %s with no fallback or retained connection claim", async (status) => {
    const navigate = vi.fn();
    const fetcher = vi.fn().mockResolvedValueOnce(list(provider("connected"))).mockResolvedValueOnce(Response.json({ error: "denied", message: "private detail" }, { status }));
    vi.stubGlobal("fetch", fetcher);
    render(<ProviderAuthorizationPanel navigateToAuthorization={navigate} />);
    fireEvent.click(await screen.findByRole("button", { name: "Reconnect Notion" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getAllByRole("alert")).toHaveLength(1);
    expect(screen.queryByText("Provider authorized")).toBeNull();
    expect(document.body.textContent).not.toContain("private detail");
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(navigate).not.toHaveBeenCalled();
  });

  it("never promotes a callback query to provider authorization", async () => {
    mock.query = "connection=connected";
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(list(provider("authorization_required"))));
    render(<ProviderAuthorizationPanel />);
    expect(await screen.findByText("Authorization required")).toBeTruthy();
    expect(screen.queryByText("Provider authorized")).toBeNull();
  });

  it("offers accessible recovery for an expired callback and rechecks live status", async () => {
    mock.query = "connection=expired";
    const fetcher = vi.fn().mockResolvedValueOnce(list(provider("authorization_required"))).mockResolvedValueOnce(list(provider("connected")));
    vi.stubGlobal("fetch", fetcher);
    render(<ProviderAuthorizationPanel />);
    await screen.findByRole("button", { name: "Reconnect Notion" });
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain("authorization link expired");
    await waitFor(() => expect(document.activeElement).toBe(alert));
    fireEvent.click(screen.getByRole("button", { name: "Check again" }));
    expect(await screen.findByText("Provider authorized")).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("disconnects only the current provider and makes reconnect explicit", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(list(provider("connected"))).mockResolvedValueOnce(Response.json({ status: "disabled", revoked: true }));
    vi.stubGlobal("fetch", fetcher);
    render(<ProviderAuthorizationPanel />);
    fireEvent.click(await screen.findByRole("button", { name: "Disconnect Notion" }));
    expect(await screen.findByText("Disconnected")).toBeTruthy();
    expect(screen.queryByText("Provider authorized")).toBeNull();
    expect(screen.getByRole("button", { name: "Reconnect Notion" })).toBeTruthy();
    expect(fetcher.mock.calls[1][0]).toBe("/api/connect/disconnect");
    expect(JSON.parse(fetcher.mock.calls[1][1].body)).toEqual({ providerKey: "notion" });
  });

  it("clears authorized state when disabled but provider revocation could not be confirmed", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(list(provider("connected"))).mockResolvedValueOnce(Response.json({ disabled: true, error: "provider_revoke_failed" }, { status: 503 })));
    render(<ProviderAuthorizationPanel />);
    fireEvent.click(await screen.findByRole("button", { name: "Disconnect Notion" }));
    expect(await screen.findByText("Disconnected")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("provider could not confirm access was removed");
    expect(screen.queryByText("Provider authorized")).toBeNull();
  });

  it("requires a fresh status check after an ambiguous disconnect response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(list(provider("connected"))).mockResolvedValueOnce(Response.json({ status: "disabled" })));
    render(<ProviderAuthorizationPanel />);
    fireEvent.click(await screen.findByRole("button", { name: "Disconnect Notion" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByText("Unavailable")).toBeTruthy();
    expect(screen.queryByText("Provider authorized")).toBeNull();
    expect(screen.queryByText("Disconnected")).toBeNull();
  });

  it("replaces an unavailable read with one useful error and recovers without inventing providers", async () => {
    const fetcher = vi.fn().mockRejectedValueOnce(new Error("secret internal message")).mockResolvedValueOnce(list(provider()));
    vi.stubGlobal("fetch", fetcher);
    render(<ProviderAuthorizationPanel />);
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getAllByRole("alert")).toHaveLength(1);
    expect(document.body.textContent).not.toContain("secret internal message");
    expect(screen.queryByText("Notion")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Check again" }));
    expect(await screen.findByRole("button", { name: "Connect Notion" })).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("refreshes on return to the window and drops previously authorized status on a failed check", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(list(provider("connected"))).mockResolvedValueOnce(Response.json({ error: "unavailable" }, { status: 503 }));
    vi.stubGlobal("fetch", fetcher);
    render(<ProviderAuthorizationPanel />);
    await screen.findByText("Provider authorized");
    fireEvent.focus(window);
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(mock.identity.refreshIdentity).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Provider authorized")).toBeNull();
  });

  it("does not render a delayed response from the previous workspace", async () => {
    const previous = deferred();
    const fetcher = vi.fn().mockReturnValueOnce(previous.promise).mockResolvedValueOnce(list(provider("disabled", "current", "Current provider")));
    vi.stubGlobal("fetch", fetcher);
    const view = render(<ProviderAuthorizationPanel />);
    mock.identity = { ...mock.identity, user: { ...mock.identity.user, workspaceId: "private-workspace-b" } };
    view.rerender(<ProviderAuthorizationPanel />);
    await screen.findByText("Current provider");
    await act(async () => previous.resolve(list(provider("connected", "previous", "Previous provider"))));
    expect(screen.queryByText("Previous provider")).toBeNull();
    expect(fetcher.mock.calls[0][1].signal.aborted).toBe(true);
  });

  it("rechecks identity before loading provider status on return", async () => {
    let finishIdentity!: () => void;
    mock.identity.refreshIdentity = vi.fn(() => new Promise<void>((resolve) => { finishIdentity = resolve; }));
    const fetcher = vi.fn().mockResolvedValueOnce(list(provider("connected"))).mockResolvedValueOnce(list(provider("disabled")));
    vi.stubGlobal("fetch", fetcher);
    render(<ProviderAuthorizationPanel />);
    await screen.findByText("Provider authorized");
    fireEvent.focus(window);
    expect(mock.identity.refreshIdentity).toHaveBeenCalledTimes(1);
    expect(fetcher).toHaveBeenCalledTimes(1);
    await act(async () => finishIdentity());
    expect(await screen.findByText("Disconnected")).toBeTruthy();
  });

  it("cancels navigation when the signed-in account changes during authorization", async () => {
    const previous = deferred(); const navigate = vi.fn();
    const fetcher = vi.fn().mockResolvedValueOnce(list(provider())).mockReturnValueOnce(previous.promise).mockResolvedValueOnce(list(provider("disabled")));
    vi.stubGlobal("fetch", fetcher);
    const view = render(<ProviderAuthorizationPanel navigateToAuthorization={navigate} />);
    fireEvent.click(await screen.findByRole("button", { name: "Connect Notion" }));
    mock.identity = { ...mock.identity, user: { ...mock.identity.user, userId: "private-user-b" } };
    view.rerender(<ProviderAuthorizationPanel navigateToAuthorization={navigate} />);
    await screen.findByText("Disconnected");
    await act(async () => previous.resolve(authorize()));
    expect(navigate).not.toHaveBeenCalled();
    expect(fetcher.mock.calls[1][1].signal.aborted).toBe(true);
  });
});


describe("marketplace discovery", () => {
  it("shows all 63 apps but only enables actions returned by the server registry", async () => {
    const fetcher = vi.fn().mockResolvedValue(list(provider()));
    vi.stubGlobal("fetch", fetcher);
    render(<ProviderAuthorizationPanel browseCatalog />);
    expect(await screen.findByText("63 apps shown")).toBeTruthy();
    expect(screen.getAllByText("Setup required")).toHaveLength(62);
    expect(screen.getByRole("button", { name: "Connect Notion" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Connect Salesforce" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Connect GitHub" })).toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("searches names and categories and explains empty results", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(list(provider())));
    render(<ProviderAuthorizationPanel browseCatalog />);
    await screen.findByText("63 apps shown");
    fireEvent.change(screen.getByRole("searchbox", { name: "Search apps" }), { target: { value: "  SALESFORCE  " } });
    expect(screen.getByText("1 app shown")).toBeTruthy();
    expect(screen.getByText("Salesforce")).toBeTruthy();
    expect(screen.queryByText("Notion")).toBeNull();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "does not exist" } });
    expect(screen.getByText("No apps match your filters. Try another search or category.")).toBeTruthy();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "" } });
    fireEvent.change(screen.getByRole("combobox", { name: "App category" }), { target: { value: "Productivity" } });
    expect(screen.getByText("12 apps shown")).toBeTruthy();
    expect(screen.getByText("Coda")).toBeTruthy();
    expect(screen.queryByText("Salesforce")).toBeNull();
  });

  it("keeps personal authorizations separate from catalog availability", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(list(provider("connected"))));
    render(<ProviderAuthorizationPanel browseCatalog />);
    await screen.findByText("63 apps shown");
    fireEvent.click(screen.getByRole("button", { name: "My connections" }));
    expect(screen.getByText("1 app shown")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Disconnect Notion" })).toBeTruthy();
    expect(screen.getByText("Provider authorized; workspace sync not enabled yet.")).toBeTruthy();
    expect(screen.queryByText("Salesforce")).toBeNull();
  });

  it("opens My connections from the integration manager link and handles empty connections", async () => {
    mock.query = "view=mine";
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(list(provider())));
    render(<ProviderAuthorizationPanel browseCatalog />);
    expect(await screen.findByText("No personal connections yet. Browse apps to authorize your own account.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Connect Notion" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Browse apps" }));
    expect(screen.getByRole("button", { name: "Connect Notion" })).toBeTruthy();
  });

  it.each([401, 403, 503])("does not replace a failed registry with an available catalog (%s)", async (status) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({}, { status })));
    render(<ProviderAuthorizationPanel browseCatalog />);
    await screen.findByRole("alert");
    expect(screen.queryByText("Salesforce")).toBeNull();
    expect(screen.queryByRole("button", { name: "Connect Notion" })).toBeNull();
    expect(screen.queryByText("Setup required")).toBeNull();
  });

  it("labels discovery entries as setup-required even when no providers are configured", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(list()));
    render(<ProviderAuthorizationPanel browseCatalog />);
    await screen.findByText("63 apps shown");
    expect(screen.getAllByText("Setup required")).toHaveLength(63);
    expect(screen.queryByRole("button", { name: /^Connect / })).toBeNull();
  });
});
