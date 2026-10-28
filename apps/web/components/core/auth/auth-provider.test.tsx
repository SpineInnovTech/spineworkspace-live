// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AuthenticatedUserProvider,
  useAuthenticatedUser,
} from "@/lib/hooks/use-authenticated-user";
import { useAuth } from "./auth-provider";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});
function Probe() {
  const legacy = useAuth();
  const shell = useAuthenticatedUser();
  return (
    <>
      <output>
        {JSON.stringify({
          legacy: legacy.user?.id ?? null,
          actor: shell.user?.userId ?? null,
          status: legacy.status,
        })}
      </output>
      <button onClick={shell.clearIdentity}>Sign out locally</button>
    </>
  );
}
describe("legacy view identity uses verified shell authority", () => {
  it.each([
    "account-success",
    "technical-account-success",
    "sales",
    "revops",
    "marketing",
    "content",
    "service",
    "support",
    "productengineering",
    "finance",
    "humanresources",
    "legal",
    "founderops",
  ])("shares the actual actor in %s without a mock auth provider", async (domain) => {
    localStorage.setItem("iw-mock-user", JSON.stringify({ id: "forged-local-user" }));
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          authenticated: true,
          user: { userId: `actor-${domain}`, tenantId: "tenant-test", accessibleDomains: [domain] },
        })
      )
    );
    render(
      <AuthenticatedUserProvider>
        <Probe />
      </AuthenticatedUserProvider>
    );
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe(
        JSON.stringify({
          legacy: `actor-${domain}`,
          actor: `actor-${domain}`,
          status: "authenticated",
        })
      )
    );
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("status").textContent).toBe(
      '{"legacy":null,"actor":null,"status":"unauthenticated"}'
    );
  });
  it.each([401, 403, 503])("does not invent identity on HTTP%s", async (status) => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("", { status }))
    );
    render(
      <AuthenticatedUserProvider>
        <Probe />
      </AuthenticatedUserProvider>
    );
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe(
        JSON.stringify({
          legacy: null,
          actor: null,
          status: status === 503 ? "unavailable" : "unauthenticated",
        })
      )
    );
  });
  it("cannot recover a late actor after the shared identity is cleared", async () => {
    let finish!: (response: Response) => void;
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            finish = resolve;
          })
      )
    );
    render(
      <AuthenticatedUserProvider>
        <Probe />
      </AuthenticatedUserProvider>
    );
    fireEvent.click(screen.getByRole("button"));
    await act(async () =>
      finish(Response.json({ authenticated: true, user: { userId: "late-actor" } }))
    );
    expect(screen.getByRole("status").textContent).toBe(
      '{"legacy":null,"actor":null,"status":"unauthenticated"}'
    );
  });
});
