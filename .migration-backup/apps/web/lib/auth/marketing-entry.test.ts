import { describe, expect, it } from "vitest";
import { crossAuthLink, resolveMarketingAuthEntry } from "./marketing-entry";

describe("marketing domain auth entry", () => {
  it("preserves an Account Success signup return through the login cross-link", () => {
    const params = new URLSearchParams({
      next: "/workspace/work/account-success/dashboard",
      entry_domain: "account-success",
    });
    const signup = resolveMarketingAuthEntry(params);
    const login = new URL(crossAuthLink("login", signup), "https://app.spineworkspace.com");
    expect(login.pathname).toBe("/login");
    expect(resolveMarketingAuthEntry(login.searchParams)).toEqual(signup);
  });

  it("resolves ?solution= slugs to canonical operational projections and default views", () => {
    expect(resolveMarketingAuthEntry(new URLSearchParams("solution=account-success"))).toEqual({
      next: "/workspace/work/account-success/dashboard",
      entryDomain: "account-success",
    });
    expect(resolveMarketingAuthEntry(new URLSearchParams("solution=product-engineering"))).toEqual({
      next: "/workspace/work/productengineering/dashboard",
      entryDomain: "productengineering",
    });
    expect(resolveMarketingAuthEntry(new URLSearchParams("solution=human-resources"))).toEqual({
      next: "/workspace/work/humanresources/dashboard",
      entryDomain: "humanresources",
    });
    expect(resolveMarketingAuthEntry(new URLSearchParams("solution=founder-ops"))).toEqual({
      next: "/workspace/work/founderops/company-overview",
      entryDomain: "founderops",
    });
    expect(resolveMarketingAuthEntry(new URLSearchParams("entry_domain=sales"))).toEqual({
      next: "/workspace/work/sales/dashboard",
      entryDomain: "sales",
    });
  });

  it("keeps founder operations on the registered company overview view", () => {
    expect(resolveMarketingAuthEntry(new URLSearchParams("entry_domain=founderops")).next)
      .toBe("/workspace/work/founderops/company-overview");
  });

  it("keeps the founder alias on its registered company overview view", () => {
    expect(resolveMarketingAuthEntry(new URLSearchParams("entry_domain=founder")).next)
      .toBe("/workspace/work/founder/company-overview");
  });

  it("sends industry pages without a registered domain to My Work", () => {
    expect(resolveMarketingAuthEntry(new URLSearchParams("next=%2Fworkspace%2Fmy-work")).next)
      .toBe("/workspace/my-work");
    expect(resolveMarketingAuthEntry(new URLSearchParams()).next)
      .toBe("/workspace/my-work");
  });

  it("rejects offsite destinations and unknown domain hints", () => {
    const entry = resolveMarketingAuthEntry(new URLSearchParams({
      next: "https://other.example/phishing",
      entry_domain: "not-a-projection",
    }));
    expect(entry).toEqual({ next: "/workspace/my-work", entryDomain: null });
    expect(crossAuthLink("signup", entry)).not.toContain("entry_domain");
  });

  it("keeps an explicit workspace projection and its domain through both auth links", () => {
    for (const [next, domain, expectedNext] of [
      ["/workspace/my-work?projection=finance", "finance", "/workspace/work/finance/dashboard"],
      ["/workspace/my-work/?projection=finance&entry_domain=sales&filter=assigned#today", "finance", "/workspace/work/finance/dashboard?filter=assigned#today"],
      ["/workspace/work/legal/dashboard?filter=mine", "legal", "/workspace/work/legal/dashboard?filter=mine"],
    ]) {
      const entry = resolveMarketingAuthEntry(new URLSearchParams({next, entry_domain:"sales"}));
      expect(entry).toEqual({next: expectedNext, entryDomain: domain});
      const crossLink = new URL(crossAuthLink("signup", entry), "https://app.spineworkspace.com");
      expect(resolveMarketingAuthEntry(crossLink.searchParams)).toEqual(entry);
    }
  });

  it.each([
    ["/workspace?entry_domain=sales", "sales", "/workspace/work/sales/dashboard"],
    ["/workspace/?entry_domain=sales", "sales", "/workspace/work/sales/dashboard"],
    ["/workspace/my-work?entry_domain=finance&filter=assigned", "finance", "/workspace/work/finance/dashboard?filter=assigned"],
    ["/workspace/my-work/?entry_domain=finance&filter=assigned", "finance", "/workspace/work/finance/dashboard?filter=assigned"],
    ["/workspace/work/legal/dashboard?filter=mine", "legal", "/workspace/work/legal/dashboard?filter=mine"],
  ])("recovers a renderable domain after the guard encodes %s inside next", (next, entryDomain, expectedNext) => {
    const entry = resolveMarketingAuthEntry(new URLSearchParams({next}));
    expect(entry).toEqual({next: expectedNext,entryDomain});
    expect(resolveMarketingAuthEntry(new URL(crossAuthLink("signup", entry), "https://app.spineworkspace.com").searchParams)).toEqual(entry);
  });

  it("opens the registered solution view while retaining filters and anchors", () => {
    const entry = resolveMarketingAuthEntry(new URLSearchParams({
      next: "/workspace?filter=assigned#today", solution: "finance",
    }));
    expect(entry).toEqual({
      next: "/workspace/work/finance/dashboard?filter=assigned#today",
      entryDomain: "finance",
    });
  });

  it.each([
    ["founderops", "/workspace/work/founderops/company-overview"],
    ["founder", "/workspace/work/founder/company-overview"],
    ["personal", "/workspace/personal/notes"],
  ])("uses the registered %s entry instead of a generic dashboard", (solution, path) => {
    for (const next of ["/workspace", "/workspace/", "/workspace/my-work", "/workspace/my-work/"]) {
      expect(resolveMarketingAuthEntry(new URLSearchParams({
        solution, next: `${next}?filter=assigned#today`,
      })).next).toBe(`${path}?filter=assigned#today`);
    }
  });
});
