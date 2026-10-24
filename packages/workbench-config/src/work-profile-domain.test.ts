import { describe, expect, it } from "vitest";
import { workRoleForEntryDomain } from "./work-profile";
describe("entry-domain presentation defaults", () => {
  it("uses only permitted options, including a permitted manager default", () => {
    expect(workRoleForEntryDomain("sales", ["sales-manager", "personal"])).toBe("sales-manager");
    expect(workRoleForEntryDomain("finance", ["sales-rep", "personal"])).toBeNull();
  });
  it("resolves specialist lenses in the canonical business domain", () => {
    expect(workRoleForEntryDomain("technical-account-success", ["cs-manager"])).toBe("cs-manager");
    expect(workRoleForEntryDomain("content", ["marketing"])).toBe("marketing");
    expect(workRoleForEntryDomain("personal", ["personal"])).toBe("personal");
  });
  it("does not turn catalog-only or unknown domains into enabled features", () => {
    expect(workRoleForEntryDomain("platform", ["founder"])).toBeNull();
    expect(workRoleForEntryDomain("unknown", ["founder"])).toBeNull();
  });
});
