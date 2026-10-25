import { describe, expect, it } from "vitest";

import {
    getLensFromHost,
    LENS_HOST_LABELS,
    lensSignInUrl,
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

  it("points corporate marketing at spineinnovtech.spineworkspace.com", () => {
    // Export name kept stable (Approach A); default value is the InnovTech host.
    expect(SPINE_INNOVLABS_SITE).toBe("https://spineinnovtech.spineworkspace.com");
  });

  it("builds app-domain auth URLs with next and entry_domain hints", () => {
    const url = lensSignInUrl("finance");
    expect(url).toMatch(/^https:\/\/app\.spineworkspace\.com\/login\?/);
    expect(url).toContain("next=%2Fworkspace%2Fmy-work");
    expect(url).toContain("projection%3Dfinance");
    expect(url).toContain("entry_domain=finance");
  });

  it("returns Services lens to the service projection, not support", () => {
    const lens = getLensFromHost("service.spineworkspace.com");
    expect(lens?.title).toBe("Services");
    expect(lens?.projectionId).toBe("service");
    const url = lensSignInUrl("service");
    expect(url).toContain(encodeURIComponent("projection=service"));
    expect(url).not.toContain(encodeURIComponent("projection=support"));
  });
});
