import { describe, expect, it, vi, beforeEach } from "vitest";

const { removeConnection } = vi.hoisted(() => ({
  removeConnection: vi.fn(),
}));

vi.mock("@/lib/server/session", () => ({
  resolveActor: vi.fn(),
}));

vi.mock("@/lib/server/store", () => ({
  removeConnection,
}));

import { DELETE } from "@/app/api/v1/connections/[provider]/route";
import { resolveActor } from "@/lib/server/session";
import { profileFromGatewayRoles } from "@/lib/server/credential";
import type { UserProfile } from "@/lib/env";

function memberSession(profile: UserProfile) {
  return {
    userId: "user-1",
    tenantId: "tenant-a",
    profile,
    via: "session" as const,
  };
}

function deleteRequest() {
  return new Request("https://platform.spineworkspace.com/api/v1/connections/salesforce", {
    method: "DELETE",
  });
}

describe("DELETE /api/v1/connections/[provider]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects an ordinary tenant member before touching the shared connection", async () => {
    vi.mocked(resolveActor).mockResolvedValue(memberSession("member"));
    const response = await DELETE(deleteRequest(), {
      params: Promise.resolve({ provider: "salesforce" }),
    });

    expect(response.status).toBe(403);
    expect(removeConnection).not.toHaveBeenCalled();
  });

  it("rejects the legacy operator profile", async () => {
    vi.mocked(resolveActor).mockResolvedValue(memberSession("operator"));
    const response = await DELETE(deleteRequest(), {
      params: Promise.resolve({ provider: "salesforce" }),
    });

    expect(response.status).toBe(403);
    expect(removeConnection).not.toHaveBeenCalled();
  });

  it("allows a tenant admin and disconnects", async () => {
    vi.mocked(resolveActor).mockResolvedValue(memberSession("admin"));
    removeConnection.mockReturnValue({ provider: "salesforce" });
    const response = await DELETE(deleteRequest(), {
      params: Promise.resolve({ provider: "salesforce" }),
    });

    expect(response.status).toBe(200);
    expect(removeConnection).toHaveBeenCalledWith("tenant-a", "salesforce");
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