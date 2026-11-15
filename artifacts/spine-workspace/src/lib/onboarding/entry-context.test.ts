import { describe, expect, it } from "vitest";
import { onboardingEntryDomain } from "./entry-context";

describe("onboarding domain continuity", () => {
  const stale = new Headers({ cookie: "spine_entry_domain=account-success" });
  it("does not promote a historical cookie into a new profile selection", () => {
    expect(onboardingEntryDomain({}, stale, "/workspace/my-work")).toBeNull();
    expect(onboardingEntryDomain({}, stale)).toBeNull();
  });
  it.each([
    ["/workspace/work/sales/dashboard", "sales"],
    ["/workspace/my-work?projection=finance", "finance"],
    ["/workspace/work/businessops/dashboard", "operations"],
    ["/workspace/personal/notes", "personal"],
  ])("current return %s wins over an old cookie", (next, domain) => {
    expect(onboardingEntryDomain({}, stale, next)).toBe(domain);
  });
  it("uses the explicit destination before a conflicting solution hint", () => {
    expect(
      onboardingEntryDomain({ solution: "content" }, stale, "/workspace/work/sales/dashboard")
    ).toBe("sales");
    expect(
      onboardingEntryDomain({ solution: "content" }, stale, "/workspace/my-work")
    ).toBe("content");
  });
  it("recognizes a current host hint without a specified destination", () => {
    expect(
      onboardingEntryDomain(
        {},
        new Headers({ cookie: "spine_entry_domain=sales", "x-spine-domain": "ops" })
      )
    ).toBe("ops");
  });
  it("ignores invalid and malformed hints without inventing a domain", () => {
    expect(
      onboardingEntryDomain(
        {},
        new Headers({ cookie: "spine_entry_domain=%ZZ" }),
        "https://evil.test/workspace/work/sales/dashboard"
      )
    ).toBeNull();
    expect(
      onboardingEntryDomain(
        { solution: "unknown" },
        new Headers(),
        "/workspace/work/sales/../../admin"
      )
    ).toBeNull();
  });
});
