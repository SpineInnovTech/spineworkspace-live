import { describe, expect, it } from "vitest";
import { orgSpineNav, workProfileEntryPath, workProfileFromMetadata } from "./work-profile";
const sales = { role: "sales-rep" as const, projectionId: "sales" };
describe("saved role entry intent", () => {
  it("keeps shared workspace and same-role view destinations", () => {
    expect(workProfileEntryPath(sales, "/profile?section=membership")).toBe("/profile?section=membership");
    expect(workProfileEntryPath(sales, "/work/domains/sales/accounts")).toBe("/work/domains/sales/accounts");
  });
  it.each(["/work/domains/executive/company-overview", "//example.test", "/workspace/work/sales/../../founderops/company-overview", "/workspace/work/sales/%2f..%2ffounderops", "/workspace/%2e%2e/admin", "/workspace/work/sales/%2e%2e/finance/dashboard", "/workspace/work/sales/%2E./finance/dashboard"])("does not widen the saved role via %s", (path) => {
    expect(workProfileEntryPath(sales, path)).toBe("/work/domains/sales/dashboard");
  });
  it("preserves tenant administration intent for the server membership gate", () => { expect(workProfileEntryPath(sales, "/admin")).toBe("/admin"); });
  it("keeps descriptive context while deriving projection from the role", () => {
    expect(workProfileFromMetadata({ work_profile: { ...sales, projectionId: "finance", industry: "saas", organization: "Example" } })).toEqual({ ...sales, industry: "saas", organization: "Example" });
  });
  it("lists granted org domains once and leaves Personal off the org spine", () => {
    expect(orgSpineNav(["personal", "sales", "founderops", "founder", "finance", "unknown-domain"]).map((item) => item.label))
      .toEqual(["Founder", "Sales", "Finance"]);
    expect(orgSpineNav(["founderops"])[0]).toEqual({
      id: "founderops", label: "Founder", href: "/work/domains/executive/company-overview",
    });
  });
});
