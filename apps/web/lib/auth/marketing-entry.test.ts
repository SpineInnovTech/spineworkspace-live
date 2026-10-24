import { describe, expect, it } from "vitest";
import { crossAuthLink, resolveMarketingAuthEntry } from "./marketing-entry";

describe("marketing domain auth entry", () => {
  it("preserves an Account Success signup return through the login cross-link", () => {
    const params = new URLSearchParams({
      next: "/work/domains/customer-success/dashboard",
      entry_domain: "account-success",
    });
    const signup = resolveMarketingAuthEntry(params);
    const login = new URL(crossAuthLink("login", signup), "https://app.spineworkspace.com");
    expect(login.pathname).toBe("/login");
    expect(resolveMarketingAuthEntry(login.searchParams)).toEqual(signup);
  });

  it("keeps founder operations on the registered company overview view", () => {
    expect(resolveMarketingAuthEntry(new URLSearchParams("entry_domain=founderops")).next)
      .toBe("/work/domains/executive/company-overview");
  });

  it("keeps the founder alias on its registered company overview view", () => {
    expect(resolveMarketingAuthEntry(new URLSearchParams("entry_domain=founder")).next)
      .toBe("/work/domains/executive/company-overview?projection=founder");
  });

  it("sends industry pages without a registered domain to My Work", () => {
    expect(resolveMarketingAuthEntry(new URLSearchParams("next=%2Fwork")).next)
      .toBe("/work");
    expect(resolveMarketingAuthEntry(new URLSearchParams()).next)
      .toBe("/work");
  });

  it("rejects offsite destinations and unknown domain hints", () => {
    const entry = resolveMarketingAuthEntry(new URLSearchParams({
      next: "https://other.example/phishing",
      entry_domain: "not-a-projection",
    }));
    expect(entry).toEqual({ next: "/work", entryDomain: null });
    expect(crossAuthLink("signup", entry)).not.toContain("entry_domain");
  });
});


describe("domain-host sign-in context", () => {
  it("uses the Sales host before an unrelated browser hint", () => {
    const entry = resolveMarketingAuthEntry(new URLSearchParams({ next: "/work?filter=a&filter=b", entry_domain: "finance" }), "sales.spineworkspace.com");
    expect(entry.entryDomain).toBe("sales");
    const next = new URL(entry.next, "https://product.invalid");
    expect(next.searchParams.get("entry_domain")).toBe("sales");
    expect(next.searchParams.getAll("filter")).toEqual(["a", "b"]);
  });
  it("resumes a domain stored in the safe return URL after session expiry", () => {
    const entry = resolveMarketingAuthEntry(new URLSearchParams({ next: "/work?entry_domain=sales" }), "app.spineworkspace.com");
    expect(entry.entryDomain).toBe("sales");
  });
  it("does not derive a domain from a lookalike host or external return", () => {
    const entry = resolveMarketingAuthEntry(new URLSearchParams({ next: "https://external.example/finance" }), "sales.spineworkspace.com.evil.example");
    expect(entry.entryDomain).toBeNull();
  });
});

describe("public Platform entry", () => {
  it("enters authentication without asking for a business domain, retaining verified authorization downstream", () => {
    const entry = resolveMarketingAuthEntry(new URLSearchParams(), "platform.spineworkspace.com");
    expect(entry.entryDomain).toBe("platform");
    expect(entry.next).toBe("/platform?entry_domain=platform");
    expect(resolveMarketingAuthEntry(new URLSearchParams({ next: "/platform", entry_domain: "platform" })).entryDomain).toBe("platform");
  });
});
