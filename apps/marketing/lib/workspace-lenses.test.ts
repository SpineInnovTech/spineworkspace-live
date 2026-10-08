import { describe, expect, it } from "vitest";

import {
  getLensFromHost,
  LENS_HOST_LABELS,
  lensSignInUrl,
  SPINE_INNOVLABS_SITE,
  WORKSPACE_LENS_DOORS,
} from "./workspace-lenses";

describe("workspace lens doors", () => {
  it("lists fifteen public lens hosts with stable spelling", () => {
    expect(WORKSPACE_LENS_DOORS).toHaveLength(15);
    expect(LENS_HOST_LABELS.has("support")).toBe(true);
    expect(LENS_HOST_LABELS.has("ops")).toBe(true);
    expect(LENS_HOST_LABELS.has("suppport")).toBe(false);
  });

  it("resolves lens from host header", () => {
    const lens = getLensFromHost("sales.spineworkspace.com");
    expect(lens?.title).toBe("Sales");
    expect(getLensFromHost("spineworkspace.com")).toBeNull();
  });

  it("points parent marketing at spineinnovlabs.spineworkspace.com", () => {
    expect(SPINE_INNOVLABS_SITE).toBe("https://spineinnovlabs.spineworkspace.com");
  });

  it("builds auth URLs with return to projection host my-work", () => {
    const url = lensSignInUrl("finance");
    expect(url).toContain("auth.spineworkspace.com/login");
    expect(url).toContain(encodeURIComponent("https://app.spineworkspace.com/workspace/my-work?projection=finance"));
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
