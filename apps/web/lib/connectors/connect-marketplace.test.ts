import { describe, expect, it } from "vitest";
import { buildMarketplaceRows, safeReturnPath, type EcosystemBinding } from "./connect-marketplace";
import type { VercelConnectStatus } from "./vercel-connect-bridge";

const linear = { uid: "scl_linear", provider: "linear" };
const pipedrive = { uid: "scl_pipe", provider: "pipedrive" };

function rows(probes: Record<string, VercelConnectStatus>, ecosystem: EcosystemBinding[] = []) {
  return buildMarketplaceRows({
    bindings: [linear, pipedrive],
    probes: new Map(Object.entries(probes)),
    ecosystem,
    currentUserId: "user-a",
    vercelHost: "vercel-connect",
  });
}

describe("buildMarketplaceRows", () => {
  it("marks only the current user's own grant as theirs", () => {
    const [l, p] = rows({ scl_linear: "connected", scl_pipe: "authorization_required" });
    expect(l).toMatchObject({ state: "healthy", ownedByCurrentUser: true });
    expect(p).toMatchObject({ state: "available", ownedByCurrentUser: false });
  });

  it("never shows another user's Vercel Connect grant as revoked or owned", () => {
    const [l] = rows({ scl_linear: "authorization_required" }, [
      { provider: "linear", principalId: "user-b", status: "active", hosts: ["vercel-connect"] },
    ]);
    expect(l).toMatchObject({ state: "available", ownedByCurrentUser: false });
  });

  it("offers host reuse when another host already connects the provider", () => {
    const [, p] = rows({ scl_linear: "authorization_required", scl_pipe: "authorization_required" }, [
      { provider: "pipedrive", principalId: "svc", status: "active", hosts: ["composio"] },
    ]);
    expect(p).toMatchObject({ state: "host", hostName: "composio", ownedByCurrentUser: false });
  });

  it("reports revoked when this user previously granted and the grant is gone", () => {
    const [l] = rows({ scl_linear: "authorization_required" }, [
      { provider: "linear", principalId: "user-a", status: "revoked", hosts: ["vercel-connect"] },
    ]);
    expect(l).toMatchObject({ state: "revoked", ownedByCurrentUser: true });
  });

  it("keeps expired and probe errors distinct", () => {
    const [l, p] = rows({ scl_linear: "expired", scl_pipe: "error" });
    expect(l.state).toBe("expired");
    expect(p.state).toBe("unavailable");
  });
});

describe("safeReturnPath", () => {
  it("allows same-origin paths only", () => {
    expect(safeReturnPath("/workspace/setup#setup-connection", "/x")).toBe("/workspace/setup#setup-connection");
    expect(safeReturnPath("//evil.example", "/x")).toBe("/x");
    expect(safeReturnPath("https://evil.example", "/x")).toBe("/x");
    expect(safeReturnPath("/\\evil", "/x")).toBe("/x");
    expect(safeReturnPath(undefined, "/x")).toBe("/x");
  });
});
