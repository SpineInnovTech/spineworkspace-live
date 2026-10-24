import { describe, expect, it } from "vitest";
import { BUSINESS_DOMAINS } from "./product-routes";
import { publicSolutions, publicSolutionForHost, publicSolutionAuthPath, publicSolutionEntryUrl, publicSolutionForLegacyHost } from "./domain-catalog";
import { estimateWorkspacePrice } from "./workspace-pricing";

describe("Public domain entry", () => {
  it("covers exactly the thirteen IA areas with unique existing hosts", () => {
    const solutions = publicSolutions();
    expect(solutions.map(s => s.domainId)).toEqual(BUSINESS_DOMAINS.map(d => d.id));
    expect(new Set(solutions.map(s => s.hostname)).size).toBe(13);
    expect(publicSolutionForHost("cs.spineworkspace.com")?.domainId).toBe("customer_success");
    expect(publicSolutionForHost("founderops.spineworkspace.com")?.domainId).toBe("executive");
    expect(publicSolutionForHost("sales.spineworkspace.com.attacker.test")).toBeNull();
    expect(publicSolutionForHost("app.spineworkspace.com")).toBeNull();
  });
  it("carries domain context to local authentication without granting roles", () => {
    const sales = publicSolutionForHost("sales.spineworkspace.com")!;
    expect(publicSolutionAuthPath(sales, "login")).toBe("/login?next=%2Fwork&entry_domain=sales");
    const platform = publicSolutionForHost("platform.spineworkspace.com")!;
    expect(publicSolutionAuthPath(platform, "login")).toContain("next=%2Fplatform");
  });
});
describe("Compatibility and safe entry context", () => {
  it("maps old specialist and work-host roots to the matching IA area", () => {
    expect(publicSolutionForLegacyHost("account-success.spineworkspace.com")?.hostname).toBe("cs.spineworkspace.com");
    expect(publicSolutionForLegacyHost("technical-account-success.spineworkspace.com")?.domainId).toBe("customer_success");
    expect(publicSolutionForLegacyHost("gateway.spineworkspace.com")).toBeNull();
    expect(publicSolutionForLegacyHost("personal.spineworkspace.com")).toBeNull();
    expect(publicSolutionEntryUrl("founders")).toBe("https://founderops.spineworkspace.com/");
    expect(publicSolutionEntryUrl("technical-account-success")).toContain("technical-account-success");
  });
  it("keeps only bounded attribution and canonical in-product returns", () => {
    const target = new URL(publicSolutionEntryUrl("sales", "utm_source=website&next=%2Fwork%3Fscope%3Dpersonal&token=private&role=admin")!);
    expect([...target.searchParams.keys()]).toEqual(["utm_source", "next"]);
    expect(target.searchParams.get("next")).toBe("/work?scope=personal");
    expect(new URL(publicSolutionEntryUrl("sales", "next=https://attacker.test&" + "utm_source=" + "x".repeat(201))!).search).toBe("");
    const sales = publicSolutionForHost("sales.spineworkspace.com")!;
    expect(publicSolutionAuthPath(sales, "login", "//attacker.test")).toBe("/login?next=%2Fwork&entry_domain=sales");
  });
});
describe("Existing workspace price calculation", () => {
  it("preserves seats, tools, streams and optional capacity rates", () => {
    expect(estimateWorkspacePrice({ seats: 5, tools: 3, syncStreams: 2, highCapacity: false, interval: "monthly" }).billedCents).toBe(21000);
    expect(estimateWorkspacePrice({ seats: 5, tools: 3, syncStreams: 2, highCapacity: true, interval: "monthly" }).billedCents).toBe(25900);
  });
  it("retains cents when applying the annual discount and shows the full annual charge", () => {
    expect(estimateWorkspacePrice({ seats: 1, tools: 0, syncStreams: 0, highCapacity: false, interval: "annual" })).toMatchObject({ monthlyEquivalentCents: 2320, billedCents: 27840 });
  });
  it("rejects invalid seat counts and negative or fractional quantities", () => {
    for (const seats of [0, -1, 1.5, NaN, Infinity]) expect(() => estimateWorkspacePrice({ seats, tools: 0, syncStreams: 0, highCapacity: false, interval: "monthly" })).toThrow();
  });
});
