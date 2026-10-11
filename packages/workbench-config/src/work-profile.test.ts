import { describe, expect, it } from "vitest";
import { workProfileEntryPath, workProfileFromMetadata } from "./work-profile";
const sales = { role: "sales-rep" as const, projectionId: "sales" };
describe("saved role entry intent", () => {
  it("keeps shared workspace and same-role view destinations", () => {
    expect(workProfileEntryPath(sales, "/workspace/settings?section=membership")).toBe("/workspace/settings?section=membership");
    expect(workProfileEntryPath(sales, "/workspace/work/sales/accounts")).toBe("/workspace/work/sales/accounts");
  });
  it.each(["/workspace/work/founderops/company-overview", "//example.test", "/workspace/work/sales/../../founderops/company-overview", "/workspace/work/sales/%2f..%2ffounderops", "/workspace/%2e%2e/admin", "/workspace/work/sales/%2e%2e/finance/dashboard", "/workspace/work/sales/%2E./finance/dashboard", "/admin"])("does not widen the saved role via %s", (path) => {
    expect(workProfileEntryPath(sales, path)).toBe("/workspace/work/sales/dashboard");
  });
  it("keeps descriptive context while deriving projection from the role", () => {
    expect(workProfileFromMetadata({ work_profile: { ...sales, projectionId: "finance", industry: "saas", organization: "Example" } })).toEqual({ ...sales, industry: "saas", organization: "Example" });
  });
});
