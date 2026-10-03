import { describe, expect, it } from "vitest";
import { ADMIN_SECTIONS, resolveAdminSection } from "./section-routes";

describe("resolveAdminSection", () => {
  it("resolves plan-usage and legacy paywall alias", () => {
    expect(resolveAdminSection("plan-usage")).toBe("plan-usage");
    expect(resolveAdminSection("paywall")).toBe("plan-usage");
    expect(resolveAdminSection("entitlements")).toBe("plan-usage");
  });

  it("does not treat admin/paywall as primary section ids", () => {
    expect(ADMIN_SECTIONS).toContain("plan-usage");
    expect(ADMIN_SECTIONS).not.toContain("admin");
    expect(ADMIN_SECTIONS).not.toContain("paywall");
  });

  it("defaults unknown to organizations", () => {
    expect(resolveAdminSection(undefined)).toBe("organizations");
    expect(resolveAdminSection("admin")).toBe("organizations");
  });
});
