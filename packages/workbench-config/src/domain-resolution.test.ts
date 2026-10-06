import { describe, expect, it } from "vitest";

import {
  DOMAIN_CLASSES,
  canonicalDomainIds,
  domainClassOf,
  domainLabelFromHost,
  resolveRequestedDomain,
} from "./domain-resolution";

describe("domain resolution = projection request", () => {
  it("resolves Work domains from the host, including the test lane", () => {
    expect(resolveRequestedDomain({ host: "account-success.spineworkspace.com" })).toMatchObject({
      domain: "account-success",
      source: "host",
      domainClass: "work",
      known: true,
    });
    expect(resolveRequestedDomain({ host: "sales.test.spineworkspace.com:443" }).domain).toBe("sales");
  });

  it("canonicalizes aliases (cs, businessops, service)", () => {
    expect(resolveRequestedDomain({ host: "cs.spineworkspace.com" }).domain).toBe("account-success");
    expect(resolveRequestedDomain({ header: "businessops" }).domain).toBe("operations");
    expect(resolveRequestedDomain({ param: "service" }).domain).toBe("support");
  });

  it("product surfaces, public and app/gateway hosts request no Work domain", () => {
    for (const host of [
      "auth.spineworkspace.com",
      "app.spineworkspace.com",
      "gateway.test.spineworkspace.com",
      "www.spineworkspace.com",
      "docs.spineworkspace.com",
      "localhost:3000",
      "evil.example.com",
    ]) {
      expect(resolveRequestedDomain({ host }).domain).toBeNull();
    }
    expect(resolveRequestedDomain({ host: "auth.spineworkspace.com" }).domainClass).toBe("product-surface");
    expect(resolveRequestedDomain({ host: "www.spineworkspace.com" }).domainClass).toBe("public");
  });

  it("explicit param beats header beats host", () => {
    expect(
      resolveRequestedDomain({ param: "finance", header: "sales", host: "legal.spineworkspace.com" })
    ).toMatchObject({ domain: "finance", source: "param" });
    expect(resolveRequestedDomain({ header: "sales", host: "legal.spineworkspace.com" })).toMatchObject({
      domain: "sales",
      source: "header",
    });
  });

  it("unknown or malformed explicit domains are still requests (so they get denied), never null", () => {
    expect(resolveRequestedDomain({ param: "nonexistent-domain" })).toMatchObject({
      domain: "nonexistent-domain",
      known: false,
    });
    const malformed = resolveRequestedDomain({ header: "../../etc" });
    expect(malformed.domain).not.toBeNull();
    expect(malformed.known).toBe(false);
  });

  it("classifies the product topology domain classes", () => {
    expect(DOMAIN_CLASSES.work).toContain("technical-account-success");
    expect(domainClassOf("brandstore")).toBe("internal-company");
    expect(domainClassOf("orgmemory")).toBe("internal-company");
    expect(domainClassOf("onboarding")).toBe("product-surface");
    expect(domainClassOf("changelog")).toBe("public");
    expect(domainClassOf("founder")).toBe("work");
    expect(domainClassOf("nope")).toBeNull();
  });

  it("domainLabelFromHost only accepts spineworkspace hosts", () => {
    expect(domainLabelFromHost("Legal.SpineWorkspace.com.")).toBe("legal");
    expect(domainLabelFromHost("legal.spineworkspace.com.evil.io")).toBeNull();
  });

  it("canonicalDomainIds de-duplicates aliases of One Access grants", () => {
    expect(canonicalDomainIds(["account-success", "cs", "businessops", "operations", "bizops"])).toEqual([
      "account-success",
      "operations",
      "bizops",
    ]);
  });
});
