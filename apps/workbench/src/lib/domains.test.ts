import { describe, expect, it } from "vitest";

import { DOMAIN_HOSTS, domainForHost } from "./domains";

describe("host to domain resolution", () => {
  it("maps every canonical Workbench host to one domain", () => {
    expect(domainForHost("account-success.spineworkspace.com")).toBe("account-success");
    expect(domainForHost("CS.spineworkspace.com:443")).toBe("account-success");
    expect(domainForHost("www.sales.spineworkspace.com")).toBe("sales");
    expect(domainForHost("platform.spineworkspace.com")).toBe("platform-administration");
  });

  it("refuses to invent a domain for an unknown or missing host", () => {
    for (const host of [null, undefined, "", "app.spineworkspace.com", "unknown.spineworkspace.com", "localhost:3000"]) {
      expect(domainForHost(host)).toBeNull();
    }
  });

  it("keeps the host map one-to-one with the domains it claims", () => {
    expect(Object.keys(DOMAIN_HOSTS)).toHaveLength(14);
    expect(new Set(Object.values(DOMAIN_HOSTS)).size).toBe(13);
  });
});
