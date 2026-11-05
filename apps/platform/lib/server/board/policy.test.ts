import { describe, expect, it } from "vitest";

import {
  BOARD_POLICY_VERSION,
  BoardAuthorizationError,
  hasPermission,
  permissionsForRole,
  requirePermission,
  roleForProfile,
} from "./policy";
import type { BoardActor, BoardRole } from "./types";

function actorFor(role: BoardRole): BoardActor {
  return {
    userId: "user-1",
    tenantId: "tenant-a",
    workspaceId: "tenant-wide",
    role,
    profile: role,
    via: "session",
    permissions: permissionsForRole(role),
    policyVersion: BOARD_POLICY_VERSION,
    traceId: "trace-test",
  };
}

describe("board role policy", () => {
  it("maps known session profiles onto board roles", () => {
    expect(roleForProfile("admin")).toBe("admin");
    expect(roleForProfile("operator")).toBe("operator");
    expect(roleForProfile("integrator")).toBe("operator");
    expect(roleForProfile("analyst")).toBe("member");
    expect(roleForProfile("member")).toBe("member");
    expect(roleForProfile("guest")).toBe("guest");
  });

  it("fails closed for an unknown profile", () => {
    expect(roleForProfile("superuser")).toBe("guest");
    expect(roleForProfile("")).toBe("guest");
    expect(roleForProfile("  ADMIN  ")).toBe("admin");
  });

  it("denies an ordinary member every administrative and write permission", () => {
    const member = actorFor("member");

    expect(hasPermission(member, "board.read")).toBe(true);
    expect(hasPermission(member, "board.admin.read")).toBe(false);
    expect(hasPermission(member, "board.configure")).toBe(false);
    expect(hasPermission(member, "board.activate")).toBe(false);
    expect(hasPermission(member, "board.audit.read")).toBe(false);
    expect(hasPermission(member, "board.billing.read")).toBe(false);
    expect(hasPermission(member, "board.developer.read")).toBe(false);
  });

  it("denies a guest every administrative and write permission", () => {
    const guest = actorFor("guest");
    expect(hasPermission(guest, "board.read")).toBe(true);
    expect(hasPermission(guest, "board.configure")).toBe(false);
    expect(hasPermission(guest, "board.activate")).toBe(false);
    expect(hasPermission(guest, "board.admin.read")).toBe(false);
  });

  it("withholds billing and developer access from an operator", () => {
    const operator = actorFor("operator");
    expect(hasPermission(operator, "board.configure")).toBe(true);
    expect(hasPermission(operator, "board.activate")).toBe(true);
    expect(hasPermission(operator, "board.billing.read")).toBe(false);
    expect(hasPermission(operator, "board.developer.read")).toBe(false);
  });

  it("grants an admin the full permission set", () => {
    const admin = actorFor("admin");
    for (const permission of [
      "board.read",
      "board.admin.read",
      "board.configure",
      "board.activate",
      "board.audit.read",
      "board.billing.read",
      "board.developer.read",
    ] as const) {
      expect(hasPermission(admin, permission)).toBe(true);
    }
  });

  it("throws a 403 carrying the required permission when a member tries to configure", () => {
    const member = actorFor("member");
    expect(() => requirePermission(member, "board.configure")).toThrow(BoardAuthorizationError);
    try {
      requirePermission(member, "board.configure");
    } catch (error) {
      const authorization = error as BoardAuthorizationError;
      expect(authorization.status).toBe(403);
      expect(authorization.requiredPermission).toBe("board.configure");
    }
  });

  it("does not throw when the permission is held", () => {
    expect(() => requirePermission(actorFor("admin"), "board.activate")).not.toThrow();
  });
});
