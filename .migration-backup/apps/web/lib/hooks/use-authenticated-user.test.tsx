// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthenticatedUserProvider, useAuthenticatedUser } from "./use-authenticated-user";
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
function AccountProbe() {
  const { user, status, clearIdentity, refreshIdentity } = useAuthenticatedUser();
  return <><output>{JSON.stringify({ user, status })}</output><button onClick={clearIdentity}>Clear</button>
    <button onClick={() => void refreshIdentity()}>Retry</button></>;
}
describe("shared account identity", () => {
  it("cannot restore a late identity response after sign-out", async () => {
    let finish!: (response: Response) => void;
    vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>((resolve) => { finish = resolve; })));
    render(<AuthenticatedUserProvider><AccountProbe /></AuthenticatedUserProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    await act(async () => { finish(Response.json({ authenticated: true, user: { userId: "old", name: "Old actor" } })); });
    expect(screen.getByRole("status").textContent).toBe('{"user":null,"status":"unauthenticated"}');
  });
  it("exposes actual organization, membership and selected work role to account controls", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ authenticated: true, user: {
      userId: "p", name: "Person", tenantId: "t", tenantName: "Example", membershipRole: "member",
      workProfile: { role: "cs-manager", projectionId: "account-success" }, accessibleDomains: ["account-success", "personal"],
    } })));
    render(<AuthenticatedUserProvider><AccountProbe /></AuthenticatedUserProvider>);
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain('"membershipRole":"member"'));
    expect(screen.getByRole("status").textContent).toContain('"tenantName":"Example"');
    expect(screen.getByRole("status").textContent).toContain('"role":"cs-manager"');
  });
  it("allows retry after an identity outage and clears identity after sign-out", async () => {
    const fetcher = vi.fn().mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(Response.json({ authenticated: true, user: { userId: "p", name: "Person" } }));
    vi.stubGlobal("fetch", fetcher);
    render(<AuthenticatedUserProvider><AccountProbe /></AuthenticatedUserProvider>);
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain('"unavailable"'));
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain('"authenticated"'));
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByRole("status").textContent).toBe('{"user":null,"status":"unauthenticated"}');
  });
});
