import { describe, expect, it } from "vitest";

import { resolveSpineManifestViewId } from "./domain-view-spine-bridge";

describe("resolveSpineManifestViewId", () => {
  it("maps service SLA SSOT id to support manifest id", () => {
    expect(resolveSpineManifestViewId("service", "sla-dashboard", "support")).toBe("sla-tracker");
  });

  it("passes through ids that match manifest", () => {
    expect(resolveSpineManifestViewId("marketing", "campaigns", "marketing")).toBe("campaigns");
  });

  it("maps legacy email SSOT to email-studio manifest id", () => {
    expect(resolveSpineManifestViewId("marketing", "email", "marketing")).toBe("email-studio");
  });

  it("maps cs-accounts-hub SSOT alias to csm-accounts-hub manifest id", () => {
    expect(resolveSpineManifestViewId("account-success", "cs-accounts-hub", "account-success")).toBe(
      "csm-accounts-hub"
    );
  });
});
