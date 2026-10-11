import { randomUUID } from "node:crypto";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const dependencies = vi.hoisted(() => ({ validate: vi.fn(), destination: vi.fn() }));
vi.mock("@descope/nextjs-sdk/server", () => ({
  createSdk: () => ({ validateSession: dependencies.validate }),
}));
vi.mock("@/lib/auth/post-auth-destination", async (original) => ({
  ...await original<typeof import("@/lib/auth/post-auth-destination")>(),
  resolvePostAuthReturnTo: dependencies.destination,
}));

import { WorkspaceEntryError } from "@/lib/auth/post-auth-destination";
import { POST } from "./route";

describe("platform session after workspace resolution", () => {
  let credential: string;
  beforeEach(() => {
    dependencies.validate.mockReset();
    dependencies.destination.mockReset();
    vi.stubEnv("NEXT_PUBLIC_DESCOPE_PROJECT_ID", "unit-test-project");
    vi.stubEnv("NODE_ENV", "production");
    // Fixture at the SDK verification boundary, never a live credential.
    credential = `fixture.${Buffer.from(JSON.stringify({ sub: randomUUID(), exp: Math.floor(Date.now()/1000)+600 })).toString("base64url")}.fixture`;
    dependencies.validate.mockResolvedValue({ token: { jwt: credential } });
  });
  afterEach(() => vi.unstubAllEnvs());

  function request() {
    return new NextRequest("https://app.test.spineworkspace.com/api/auth/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ credential, returnTo: "/workspace/my-work" }),
    });
  }

  it.each([
    [503, "workspace_not_started"],
    [409, "tenant_selection_required"],
  ] as const)("returns %s without an app session when workspace resolution reports %s", async (status, code) => {
    dependencies.destination.mockRejectedValue(new WorkspaceEntryError(code, status));
    const response = await POST(request());
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({ error: code });
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("sets the protected app cookie after successful verified entry", async () => {
    dependencies.destination.mockResolvedValue("/workspace/my-work");
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ authenticated: true, returnTo: "/workspace/my-work" });
    const cookie = response.headers.get("set-cookie") ?? "";
    expect(cookie).toContain("iw_session=");
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
  });

  it("rejects a credential that the SDK does not validate", async () => {
    dependencies.validate.mockRejectedValue(new Error("invalid fixture"));
    const response = await POST(request());
    expect(response.status).toBe(401);
    expect(dependencies.destination).not.toHaveBeenCalled();
    expect(response.headers.get("set-cookie")).toBeNull();
  });
});
