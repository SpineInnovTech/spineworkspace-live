import { describe, expect, it } from "vitest";
import { publicSolutions } from "@spineworkspace/workbench-config";
import { PRODUCT_ROUTES, solutionEntryRedirect } from "./product-paths";
import { SITE_NAV, FOOTER_GROUPS } from "./site-structure";

describe("Thirteen subdomain solution funnel", () => {
  it("links the menu and footer directly to all thirteen canonical hosts", () => {
    const expected = publicSolutions().map(solution => solution.origin);
    expect(expected).toHaveLength(13);
    expect(SITE_NAV.find(group => group.label === "Solutions")?.children?.map(link => link.href)).toEqual(expected);
    expect(FOOTER_GROUPS.find(group => group.title === "Solutions")?.links.map(link => link.href)).toEqual(expected);
    expect(PRODUCT_ROUTES.some(path => path.startsWith("/solutions"))).toBe(false);
  });
  it("resolves all domain aliases to their actual host, rather than an unrelated department", () => {
    expect(solutionEntryRedirect("/solutions/founderops")).toBe("https://founderops.spineworkspace.com/");
    expect(solutionEntryRedirect("/solutions/account-success")).toBe("https://cs.spineworkspace.com/");
    expect(solutionEntryRedirect("/solutions/finance")).toBe("https://finance.spineworkspace.com/");
    expect(solutionEntryRedirect("/solutions")).toBe("/#solutions");
    expect(solutionEntryRedirect("/solutions/not-a-domain")).toBeNull();
  });
  it("preserves bounded attribution and safe return context, excluding arbitrary credentials", () => {
    const target = new URL(solutionEntryRedirect("/solutions/sales", "?utm_source=website&next=%2Fwork%3Fscope%3Dpersonal&token=private&return=https://attacker.test")!);
    expect(target.searchParams.get("next")).toBe("/work?scope=personal");
    expect(target.searchParams.get("utm_source")).toBe("website");
    expect([...target.searchParams.keys()]).toEqual(["utm_source", "next"]);
    expect(new URL(solutionEntryRedirect("/solutions/sales", "?next=//attacker.test")!).search).toBe("");
    expect(new URL(solutionEntryRedirect("/solutions/technical-account-success")!).searchParams.get("next")).toContain("projection=technical-account-success");
  });
});
