import { afterEach, describe, expect, it } from "vitest";
import {
  PLATFORM_CONNECTIONS_PATH,
  WORKBENCH_INTEGRATION_MANAGER_PATH,
} from "@/lib/platform/shared-connections-surface";
import { authorizeWorkRoute, canonicalDomainId, resolveAuthorizedNavigation } from "./authorized-navigation";

const navigation = (accessibleDomains: string[]) => resolveAuthorizedNavigation({
  tenantId: "tenant", workspaceId: "workspace", membershipRole: "member", accessibleDomains,
});

afterEach(() => {
  delete process.env.NEXT_PUBLIC_PLATFORM_ORIGIN;
  delete process.env.NEXT_PUBLIC_PLATFORM_URL;
});

describe("platform Integrations Manager uses shared connections resolver", () => {
  it("falls back to Workbench Integration Manager without a control-plane origin", () => {
    const nav = resolveAuthorizedNavigation({ membershipRole: "admin" });
    const im = nav.platform?.find((item) => item.id === "integration-manager");
    expect(im).toEqual({
      id: "integration-manager",
      label: "Integrations Manager",
      href: WORKBENCH_INTEGRATION_MANAGER_PATH,
      external: false,
    });
    expect(im?.href).not.toContain("view=mine");
    expect(im?.href).not.toContain("connector-marketplace");
  });

  it("hands off to control-plane Integrate connections when origin is set", () => {
    process.env.NEXT_PUBLIC_PLATFORM_ORIGIN = "https://platform.example.com";
    const nav = resolveAuthorizedNavigation({ membershipRole: "admin" });
    const im = nav.platform?.find((item) => item.id === "integration-manager");
    expect(im).toEqual({
      id: "integration-manager",
      label: "Integrations Manager",
      href: `https://platform.example.com${PLATFORM_CONNECTIONS_PATH}`,
      external: true,
    });
  });
});

describe("registered domain identity is not a presentation-menu alias", () => {
  it.each(["ops", "operations", "founderops"])("does not grant another operational domain through %s", granted => {
    const nav = navigation([granted]);
    for (const requested of ["ops", "operations", "founderops"]) {
      expect(authorizeWorkRoute(nav, [requested, "dashboard"]).allowed).toBe(requested === granted);
    }
    if (granted !== "founderops") expect(nav.domains[0].views).toEqual([]);
  });
  it("keeps all three grants and their catalog labels when the user has all three", () => {
    const nav = navigation(["ops", "businessops", "founder"]);
    expect(nav.domains.map(({ canonicalId, label }) => [canonicalId, label])).toEqual([
      ["founderops", "Founder"], ["operations", "Business Operations"], ["ops", "Operations"],
    ]);
    expect(nav.domains[1].href).toBe("/workspace/work/operations/dashboard");
    expect(nav.domains[2].href).toBe("/workspace/work/ops/dashboard");
  });
  it("normalizes approved aliases without losing catalog labels or duplicating grants", () => {
    const nav = navigation(["cs", "account-success", "hr", "people", "product-engineering", "tas"]);
    expect(nav.domains.map(({ label }) => label)).toEqual([
      "Customer Success", "Product & Engineering", "Human Resources", "Technical Account Success",
    ]);
    expect(canonicalDomainId("founder-ops")).toBe("founderops");
    expect(canonicalDomainId("it-admin")).toBe("ops");
    expect(canonicalDomainId("business-operations")).toBe("operations");
  });
  it("also keeps Product separate from the older Product & Engineering presentation alias", () => {
    const nav = navigation(["product"]);
    expect(authorizeWorkRoute(nav, ["product", "dashboard"]).allowed).toBe(true);
    expect(authorizeWorkRoute(nav, ["productengineering", "dashboard"]).allowed).toBe(false);
    expect(nav.domains[0].label).toBe("Product");
    expect(nav.domains[0].views).toEqual([]);
  });
  it("never derives domain grants from a work profile and keeps Personal in the shared shell", () => {
    const nav = resolveAuthorizedNavigation({ membershipRole: "member", accessibleDomains: ["personal"], workProfile: { role: "founder" } });
    expect(nav.domains).toEqual([]);
    expect(authorizeWorkRoute(nav, ["founder", "dashboard"]).allowed).toBe(false);
  });
});
