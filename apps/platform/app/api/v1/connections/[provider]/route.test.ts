import { describe, expect, it, vi, afterEach } from "vitest";
import { GET, PATCH, DELETE } from "./route";
import { GET as list, POST as create } from "../route";
import { profileFromGatewayRoles } from "@/lib/server/credential";
afterEach(() => vi.unstubAllGlobals());
describe("legacy process connection authority is retired", () => {
  it.each([GET, PATCH, DELETE, list, create])("does not imply authorization or revocation from local state", async handler => {
    const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    const response = handler();
    expect(response.status).toBe(410);
    const body: unknown = await response.json();
    expect(body).toMatchObject({ error: "legacy_connection_registry_retired", manageConnections: "/integrate" });
    expect(body).not.toHaveProperty("connected");
    expect(body).not.toHaveProperty("ok");
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("profileFromGatewayRoles", () => {
  it("maps owner and admin membership to the admin profile", () => {
    expect(profileFromGatewayRoles(["owner"])).toBe("admin");
    expect(profileFromGatewayRoles(["admin"])).toBe("admin");
  });

  it("keeps an ordinary member at member", () => {
    expect(profileFromGatewayRoles(["member"])).toBe("member");
    expect(profileFromGatewayRoles([])).toBe("member");
    expect(profileFromGatewayRoles(["host"])).toBe("member");
  });
});