import { describe, expect, it } from "vitest";

import {
    COMPOSITION_HOST_LABELS,
    getLensFromHost,
    isDoorHostLabel,
    LENS_HOST_LABELS,
    lensPostAuthNextPath,
    lensSignInUrl,
    lensSignUpUrl,
    SPINE_INNOVLABS_SITE,
    WORKSPACE_LENS_DOORS,
} from "./workspace-lenses";

describe("workspace lens doors", () => {
  it("lists sixteen public lens hosts with stable spelling", () => {
    expect(WORKSPACE_LENS_DOORS).toHaveLength(16);
    expect(LENS_HOST_LABELS.has("support")).toBe(true);
    expect(LENS_HOST_LABELS.has("revops")).toBe(true);
    expect(LENS_HOST_LABELS.has("ops")).toBe(true);
    expect(LENS_HOST_LABELS.has("suppport")).toBe(false);
  });

  it("resolves lens from host header", () => {
    const lens = getLensFromHost("sales.spineworkspace.com");
    expect(lens?.title).toBe("Sales");
    expect(getLensFromHost("spineworkspace.com")).toBeNull();
  });

  it("serves the four composition hosts from the door their solution card links to (ADR-2026-11-16-06)", () => {
    expect([...COMPOSITION_HOST_LABELS].sort()).toEqual(["executive", "operations", "product", "success"]);
    expect(getLensFromHost("success.spineworkspace.com")?.hostLabel).toBe("account-success");
    expect(getLensFromHost("executive.spineworkspace.com")?.hostLabel).toBe("founderops");
    expect(getLensFromHost("product.spineworkspace.com")?.hostLabel).toBe("productengineering");
    expect(getLensFromHost("operations.spineworkspace.com")?.hostLabel).toBe("businessops");
    expect(isDoorHostLabel("success")).toBe(true);
    expect(isDoorHostLabel("business-intelligence")).toBe(false);
    expect(WORKSPACE_LENS_DOORS).toHaveLength(16);
  });

  it("keeps the composition host as the sign-in entry and uses its solution's work entry", () => {
    const signIn = new URL(lensSignInUrl("success"));
    expect(signIn.searchParams.get("entry_domain")).toBe("success");
    expect(signIn.searchParams.get("next")).toBe("/workspace/work/account-success/dashboard");
    expect(new URL(lensSignUpUrl("executive")).searchParams.get("entry_domain")).toBe("executive");
    expect(lensPostAuthNextPath("executive")).toBe("/workspace/work/founderops/company-overview");
    expect(lensPostAuthNextPath("product")).toBe("/workspace/work/product/dashboard");
    expect(lensPostAuthNextPath("operations")).toBe("/workspace/work/operations/dashboard");
  });

  it("points corporate marketing at spineinnovtech.spineworkspace.com", () => {
    // Export name kept stable (Approach A); default value is the InnovTech host.
    expect(SPINE_INNOVLABS_SITE).toBe("https://spineinnovtech.spineworkspace.com");
  });

  it("builds app-domain auth URLs with next and entry_domain hints", () => {
    const url = lensSignInUrl("finance");
    expect(url).toMatch(/^https:\/\/app\.spineworkspace\.com\/login\?/);
    expect(url).toContain("next=%2Fworkspace%2Fwork%2Ffinance%2Fdashboard");
    expect(url).toContain("entry_domain=finance");
  });

  it("returns Services lens to the service projection, not support", () => {
    const lens = getLensFromHost("service.spineworkspace.com");
    expect(lens?.title).toBe("Services");
    expect(lens?.projectionId).toBe("service");
    const url = lensSignInUrl("service");
    expect(url).toContain(encodeURIComponent("/workspace/work/service/dashboard"));
    expect(url).not.toContain(encodeURIComponent("projection=support"));
  });
});

it.each([
  ["businessops", "/workspace/work/operations/dashboard"],
  ["ops", "/workspace/work/ops/dashboard"],
  ["personal", "/workspace/personal/notes"],
])("preserves %s in both auth entries", (domain, destination) => {
  for (const builder of [lensSignInUrl, lensSignUpUrl]) {
    const url = new URL(builder(domain));
    expect(url.searchParams.get("next")).toBe(destination);
    expect(url.searchParams.get("entry_domain")).toBe(domain);
  }
});
