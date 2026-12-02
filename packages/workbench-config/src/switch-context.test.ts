import { describe, expect, it } from "vitest";

import { resolveSwitchContext, sessionCookieDomain, switchTargetsForActor, SwitchContextError } from "./switch-context";

const actor = {
  userId: "u_1",
  tenantId: "t_acme",
  role: "lead",
  entitlements: ["spine-fabric", "ai-workbench"],
  issuer: "neon-auth",
};

describe("switch context", () => {
  it("resolves a verified actor into a switchable context", () => {
    const context = resolveSwitchContext(actor);
    expect(context).toEqual({
      userId: "u_1",
      tenantId: "t_acme",
      role: "lead",
      entitlements: ["spine-fabric", "ai-workbench"],
      isOperator: false,
    });
  });

  it("refuses an actor with no subject or no tenant", () => {
    expect(() => resolveSwitchContext({ userId: "" })).toThrow(/verified session/);
    expect(() => resolveSwitchContext({ userId: "u_1" })).toThrow(/no tenant/);
    expect(() => resolveSwitchContext({ userId: "u_1", tenantId: null })).toThrow(SwitchContextError);
  });

  it("refuses a tenant the actor does not belong to", () => {
    expect(() => resolveSwitchContext(actor, { requestedTenantId: "t_other" })).toThrow(/does not match/);
    expect(() => resolveSwitchContext(actor, { requestedTenantId: "t_acme" })).not.toThrow();
  });

  it("refuses an unknown role or entitlement instead of defaulting", () => {
    expect(() => resolveSwitchContext({ ...actor, role: "superuser" })).toThrow(/Unknown role/);
    expect(() => resolveSwitchContext({ ...actor, role: undefined })).toThrow(/Unknown role/);
    expect(() => resolveSwitchContext({ ...actor, entitlements: ["spine-frabric"] })).toThrow(/Unknown entitlement/);
    expect(() => resolveSwitchContext({ ...actor, entitlements: ["SPINE-FABRIC"] })).not.toThrow();
  });

  it("gives an operator the admin console and a lead without entitlements nothing extra", () => {
    const { targets } = switchTargetsForActor({ ...actor, role: "operator" }, { current: "human-workbench" });
    expect(targets.find((t) => t.id === "admin")!.href).toBe("https://admin.spineworkspace.com/");
    const lead = switchTargetsForActor({ ...actor, entitlements: [] }, { current: "human-workbench" });
    expect(lead.targets.find((t) => t.id === "spine-fabric")!.blockedBy).toBe("entitlement");
    expect(lead.targets.find((t) => t.id === "admin")!.blockedBy).toBe("operator");
  });

  it("scopes the shared session cookie to the registrable domain", () => {
    expect(sessionCookieDomain("cs.spineworkspace.com")).toBe("spineworkspace.com");
    expect(sessionCookieDomain("AI.spineworkspace.com:443")).toBe("spineworkspace.com");
    expect(sessionCookieDomain("app.test.spineworkspace.com")).toBe("test.spineworkspace.com");
    expect(sessionCookieDomain("app.spineworkspace.com")).toBe("spineworkspace.com");
    expect(() => sessionCookieDomain("example.com")).toThrow(/not a Spine workspace host/);
  });
});
