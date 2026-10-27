import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  ALL_ESTATE_SURFACES,
  DOMAIN_MAP,
  WORK_ALIASES,
  WORK_PROJECTIONS,
  canonicalDomainIds,
  domainClassOf,
  estateProjectionIdForLabel,
  estateProjectionLabels,
  estateReservedLabels,
  resolveRequestedDomain,
} from "@spineworkspace/workbench-config";

import { proxy } from "./proxy";
import { resolveProjectionLabel } from "./lib/projection-registry/registry";
import { encodeOnboardingState } from "./lib/onboarding/server-state";

function requestFor(
  hostname: string,
  pathname = "/",
  options: {
    headers?: Record<string, string>;
    cookie?: string;
  } = {}
) {
  const url = `https://${hostname}${pathname}`;
  const headers = new Headers({
    host: hostname,
    ...(options.headers ?? {}),
  });
  if (options.cookie) {
    headers.set("cookie", options.cookie);
  }
  return new NextRequest(url, { headers });
}

describe("Adversarial Challenger: Domain Alias Registration & Routing Suite", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  /* ========================================================================
   * 1. "eng" Domain Alias Registration and Estate Integrity
   * ======================================================================== */
  describe("1. Structural registration and estate invariants for 'eng'", () => {
    it("registers 'eng' in WORK_ALIASES mapping to 'productengineering'", () => {
      const engAlias = WORK_ALIASES.find((a) => a.label === "eng");
      expect(engAlias).toBeDefined();
      expect(engAlias).toMatchObject({
        label: "eng",
        class: "work-alias",
        projectionId: "productengineering",
      });
      expect(engAlias?.title).toContain("Product Engineering");
    });

    it("maintains global uniqueness of labels across ALL_ESTATE_SURFACES", () => {
      const labels = ALL_ESTATE_SURFACES.map((s) => s.label);
      const uniqueLabels = new Set(labels);
      expect(uniqueLabels.size).toBe(labels.length);
      expect(uniqueLabels.has("eng")).toBe(true);
      expect(uniqueLabels.has("engineering")).toBe(true);
      expect(uniqueLabels.has("product-engineering")).toBe(true);
      expect(uniqueLabels.has("productengineering")).toBe(true);
    });

    it("includes 'eng' in estateProjectionLabels() and excludes from estateReservedLabels()", () => {
      const projectionLabels = estateProjectionLabels();
      const reservedLabels = estateReservedLabels();
      expect(projectionLabels).toContain("eng");
      expect(reservedLabels).not.toContain("eng");
    });

    it("resolves 'eng' directly via estateProjectionIdForLabel", () => {
      expect(estateProjectionIdForLabel("eng")).toBe("productengineering");
      expect(estateProjectionIdForLabel("engineering")).toBe("productengineering");
      expect(estateProjectionIdForLabel("product-engineering")).toBe("productengineering");
      expect(estateProjectionIdForLabel("productengineering")).toBe("productengineering");
    });

    it("classifies 'eng' as domainClass 'work'", () => {
      expect(domainClassOf("eng")).toBe("work");
      expect(domainClassOf("ENG")).toBe("work");
      expect(domainClassOf("  eng  ")).toBe("work");
      expect(domainClassOf("engineering")).toBe("work");
      expect(domainClassOf("product-engineering")).toBe("work");
      expect(domainClassOf("productengineering")).toBe("work");
    });

    it("canonicalDomainIds properly normalizes and deduplicates 'eng' with its aliases", () => {
      const mixedGrants = [
        "eng",
        "engineering",
        "productengineering",
        "product-engineering",
        "product_engineering",
      ];
      const canonical = canonicalDomainIds(mixedGrants);
      expect(canonical).toEqual(["productengineering"]);

      const multiDomainGrants = [
        "cs",
        "account-success",
        "sales",
        "bizops",
        "operations",
        "eng",
        "hr",
      ];
      expect(canonicalDomainIds(multiDomainGrants)).toEqual([
        "account-success",
        "sales",
        "operations",
        "productengineering",
        "humanresources",
      ]);
    });
  });

  /* ========================================================================
   * 2. resolveRequestedDomain Adversarial & Invariant Testing
   * ======================================================================== */
  describe("2. resolveRequestedDomain resolution across inputs and aliases", () => {
    it("resolves 'eng' via param, header, and host", () => {
      // Via param
      expect(resolveRequestedDomain({ param: "eng" })).toMatchObject({
        domain: "productengineering",
        label: "eng",
        source: "param",
        domainClass: "work",
        known: true,
        internalOnly: false,
      });

      // Via header
      expect(resolveRequestedDomain({ header: "eng" })).toMatchObject({
        domain: "productengineering",
        label: "eng",
        source: "header",
        domainClass: "work",
        known: true,
        internalOnly: false,
      });

      // Via host
      expect(resolveRequestedDomain({ host: "eng.spineworkspace.com" })).toMatchObject({
        domain: "productengineering",
        label: "eng",
        source: "host",
        domainClass: "work",
        known: true,
        internalOnly: false,
      });

      // Via test lane host
      expect(resolveRequestedDomain({ host: "eng.test.spineworkspace.com" })).toMatchObject({
        domain: "productengineering",
        label: "eng",
        source: "host",
        domainClass: "work",
        known: true,
        internalOnly: false,
      });

      // Via tenant subdomain host
      expect(resolveRequestedDomain({ host: "acme--eng.spineworkspace.com" })).toMatchObject({
        domain: "productengineering",
        label: "eng",
        source: "host",
        domainClass: "work",
        known: true,
        internalOnly: false,
      });
    });

    it("verifies all canonical aliases resolve identically", () => {
      const aliasMappings: Array<[string, string]> = [
        ["cs", "account-success"],
        ["businessops", "operations"],
        ["engineering", "productengineering"],
        ["product-engineering", "productengineering"],
        ["hr", "humanresources"],
        ["bizops", "operations"],
        ["eng", "productengineering"],
      ];

      for (const [alias, canonical] of aliasMappings) {
        expect(resolveRequestedDomain({ param: alias }), `param:${alias}`).toMatchObject({
          domain: canonical,
          source: "param",
          domainClass: "work",
          known: true,
        });

        expect(resolveRequestedDomain({ header: alias }), `header:${alias}`).toMatchObject({
          domain: canonical,
          source: "header",
          domainClass: "work",
          known: true,
        });

        expect(
          resolveRequestedDomain({ host: `${alias}.spineworkspace.com` }),
          `host:${alias}`
        ).toMatchObject({
          domain: canonical,
          source: "host",
          domainClass: "work",
          known: true,
        });

        expect(
          resolveRequestedDomain({ host: `tenant--${alias}.spineworkspace.com` }),
          `tenant-host:${alias}`
        ).toMatchObject({
          domain: canonical,
          source: "host",
          domainClass: "work",
          known: true,
        });
      }
    });

    it("strictly preserves input precedence: param > header > host", () => {
      expect(
        resolveRequestedDomain({
          param: "eng",
          header: "sales",
          host: "cs.spineworkspace.com",
        })
      ).toMatchObject({
        domain: "productengineering",
        source: "param",
      });

      expect(
        resolveRequestedDomain({
          param: "",
          header: "eng",
          host: "cs.spineworkspace.com",
        })
      ).toMatchObject({
        domain: "productengineering",
        source: "header",
      });

      expect(
        resolveRequestedDomain({
          param: "   ",
          header: "",
          host: "eng.spineworkspace.com",
        })
      ).toMatchObject({
        domain: "productengineering",
        source: "host",
      });
    });

    it("handles adversarial case, whitespace, and underscore normalization", () => {
      expect(resolveRequestedDomain({ param: "ENG" }).domain).toBe("productengineering");
      expect(resolveRequestedDomain({ param: "  eng  " }).domain).toBe("productengineering");
      expect(resolveRequestedDomain({ header: "\tENG\n" }).domain).toBe("productengineering");
      expect(resolveRequestedDomain({ host: "ENG.SpineWorkspace.COM" }).domain).toBe(
        "productengineering"
      );
      expect(resolveRequestedDomain({ param: "product_engineering" }).domain).toBe(
        "productengineering"
      );
      expect(resolveRequestedDomain({ param: "BIZOPS" }).domain).toBe("operations");
      expect(resolveRequestedDomain({ param: "BUSINESS_OPS" }).known).toBe(false);
    });

    it("resists directory traversal, null bytes, script tags, and SQL injection", () => {
      const maliciousTokens = [
        "../../etc/passwd",
        "../eng",
        "/eng",
        "eng\0evil",
        "<script>alert(1)</script>",
        "eng' OR '1'='1",
        "eng;DROP TABLE accounts;",
        "eng\r\nSet-Cookie:bad=1",
        "*.spineworkspace.com",
      ];

      for (const token of maliciousTokens) {
        const result = resolveRequestedDomain({ param: token });
        expect(result.known).toBe(false);
        expect(result.domainClass).toBeNull();
      }
    });

    it("resists suffix confusion, homograph attacks, and foreign domains", () => {
      const deceptiveHosts = [
        "eng.spineworkspace.com.attacker.com",
        "attacker.com/eng.spineworkspace.com",
        "eng.spineworkspace.com@attacker.com",
        "eng.spineworkspace.com.evil.io",
        "eng.spineworkspace.org",
        "eng.spineworkspace.net",
        // Cyrillic small letter 'е' (U+0435) homograph
        "\u0435ng.spineworkspace.com",
      ];

      for (const host of deceptiveHosts) {
        const result = resolveRequestedDomain({ host });
        expect(result.domain, `host should not resolve: ${host}`).toBeNull();
      }
    });

    it("safely handles pathological and oversized inputs without ReDoS", () => {
      const longA = "a".repeat(10_000);
      const start = performance.now();
      const result = resolveRequestedDomain({ param: longA });
      const elapsed = performance.now() - start;

      expect(elapsed).toBeLessThan(100); // Must resolve in under 100ms
      expect(result.known).toBe(false);
      expect(result.domain?.length).toBeLessThanOrEqual(64);
    });
  });

  /* ========================================================================
   * 3. Integration with Apps/Web Projection Registry (resolveProjectionLabel)
   * ======================================================================== */
  describe("3. Apps/web projection registry integration with 'eng'", () => {
    it("resolveProjectionLabel correctly resolves 'eng' to 'productengineering'", () => {
      expect(resolveProjectionLabel("eng")).toBe("productengineering");
      expect(resolveProjectionLabel("ENG")).toBe("productengineering");
      expect(resolveProjectionLabel("engineering")).toBe("productengineering");
      expect(resolveProjectionLabel("product-engineering")).toBe("productengineering");
      expect(resolveProjectionLabel("productengineering")).toBe("productengineering");
    });

    it("resolveProjectionLabel resolves other canonical domains and aliases", () => {
      expect(resolveProjectionLabel("cs")).toBe("account-success");
      expect(resolveProjectionLabel("sales")).toBe("sales");
      expect(resolveProjectionLabel("finance")).toBe("finance");
      expect(resolveProjectionLabel("bizops")).toBe("operations");
      expect(resolveProjectionLabel("businessops")).toBe("operations");
      expect(resolveProjectionLabel("operations")).toBe("operations");
      expect(resolveProjectionLabel("hr")).toBe("humanresources");
      expect(resolveProjectionLabel("humanresources")).toBe("humanresources");
    });

    it("returns null for non-existent domains", () => {
      expect(resolveProjectionLabel("unknown_domain")).toBeNull();
      expect(resolveProjectionLabel("attacker")).toBeNull();
      expect(resolveProjectionLabel("")).toBeNull();
    });
  });

  /* ========================================================================
   * 4. Proxy Middleware Subdomain Annotation & Anti-Spoofing for 'eng'
   * ======================================================================== */
  describe("4. Proxy middleware domain annotation and header protection", () => {
    const req = (h: string) => `x-middleware-request-${h}`;

    it("sets projection hint and mirrors domain headers for 'eng.spineworkspace.com'", async () => {
      const response = await proxy(requestFor("eng.spineworkspace.com"));
      expect(response.headers.get("x-middleware-rewrite")).toBeNull();
      expect(response.headers.get(req("x-projection-id"))).toBe("productengineering");
      expect(response.headers.get(req("x-iw-projection-hint"))).toBe("productengineering");
      expect(response.headers.get(req("x-spine-domain"))).toBe("productengineering");
      expect(response.headers.get(req("x-spine-domain-class"))).toBe("work");

      // Verify edge response mirrors
      expect(response.headers.get("x-spine-domain")).toBe("productengineering");
      expect(response.headers.get("x-spine-domain-class")).toBe("work");
    });

    it("handles tenant-scoped subdomain 'acme--eng.spineworkspace.com'", async () => {
      const response = await proxy(requestFor("acme--eng.spineworkspace.com"));
      expect(response.headers.get("x-middleware-rewrite")).toBeNull();
      expect(response.headers.get(req("x-projection-id"))).toBe("productengineering");
      expect(response.headers.get(req("x-iw-projection-hint"))).toBe("productengineering");
      expect(response.headers.get(req("x-iw-tenant-slug-hint"))).toBe("acme");
      expect(response.headers.get(req("x-spine-domain"))).toBe("productengineering");
      expect(response.headers.get(req("x-spine-domain-class"))).toBe("work");
    });

    it("sanitizes attacker-injected projection and domain headers on 'eng' requests", async () => {
      const response = await proxy(
        requestFor("eng.spineworkspace.com", "/", {
          headers: {
            "x-projection-id": "super-admin",
            "x-iw-projection-hint": "internal-control",
            "x-spine-domain": "brandstore",
            "x-spine-domain-class": "internal",
            "x-iw-request-path": "/admin/exploit",
          },
        })
      );

      // Spoofed values must be stripped and replaced with the genuine host annotation
      expect(response.headers.get(req("x-projection-id"))).toBe("productengineering");
      expect(response.headers.get(req("x-iw-projection-hint"))).toBe("productengineering");
      expect(response.headers.get(req("x-spine-domain"))).toBe("productengineering");
      expect(response.headers.get(req("x-spine-domain-class"))).toBe("work");
      expect(response.headers.get(req("x-iw-request-path"))).toBe("/");
    });
  });

  /* ========================================================================
   * 5. Concurrency & High-Throughput Stress Testing of proxy.ts
   * ======================================================================== */
  describe("5. Concurrency and stress harness for proxy.ts", () => {
    it("handles 500 concurrent requests across diverse routes and domains without error or state bleed", async () => {
      const validCookie = await encodeOnboardingState({
        completed: true,
        tenantId: "tenant-concurrency-proof",
        steps: {},
        profile: {
          name: "Concurrent Worker",
          email: "concurrent@spineworkspace.com",
          role: "lead-engineer",
          department: "productengineering",
          industry: "saas",
        },
      });

      const totalRequests = 500;
      const tasks: Promise<Response>[] = [];

      const startTime = performance.now();

      for (let i = 0; i < totalRequests; i++) {
        const bucket = i % 5;
        if (bucket === 0) {
          // Unauthenticated request to guarded eng workspace -> 307 redirect
          tasks.push(
            proxy(
              requestFor(
                "eng.spineworkspace.com",
                `/workspace/work/eng?req=${i}`
              )
            )
          );
        } else if (bucket === 1) {
          // Authenticated valid onboarding cookie to guarded cs workspace -> 200 next
          tasks.push(
            proxy(
              requestFor(
                "cs.spineworkspace.com",
                `/workspace/work/cs?req=${i}`,
                {
                  cookie: `iw_session=mock-session; iw_onboarding=${validCookie}`,
                }
              )
            )
          );
        } else if (bucket === 2) {
          // Visual QA bypass on sales workspace -> 200 next
          tasks.push(
            proxy(
              requestFor(
                "sales.spineworkspace.com",
                `/workspace/work/sales?req=${i}`,
                {
                  headers: { "x-workbench-qa": "true" },
                }
              )
            )
          );
        } else if (bucket === 3) {
          // Unknown subdomain -> rewrite to 404
          tasks.push(
            proxy(
              requestFor(
                `invalid-${i}.spineworkspace.com`,
                `/workspace?req=${i}`
              )
            )
          );
        } else {
          // Public exempt path /onboarding -> 200 next
          tasks.push(
            proxy(
              requestFor(
                "app.spineworkspace.com",
                `/onboarding?step=${i}`
              )
            )
          );
        }
      }

      const results = await Promise.all(tasks);
      const duration = performance.now() - startTime;

      expect(results.length).toBe(totalRequests);

      // Verify correctness and isolation per request type
      for (let i = 0; i < totalRequests; i++) {
        const bucket = i % 5;
        const res = results[i];

        if (bucket === 0) {
          expect(res.status, `req ${i} should redirect 307`).toBe(307);
          expect(res.headers.get("location")).toContain("/login?next=");
          expect(res.headers.get("x-spine-domain")).toBe("productengineering");
        } else if (bucket === 1) {
          expect(res.status, `req ${i} should pass 200`).toBe(200);
          expect(res.headers.get("x-middleware-next")).toBe("1");
          expect(res.headers.get("x-spine-domain")).toBe("account-success");
        } else if (bucket === 2) {
          expect(res.status, `req ${i} should pass QA 200`).toBe(200);
          expect(res.headers.get("x-middleware-next")).toBe("1");
          expect(res.headers.get("x-spine-domain")).toBe("sales");
        } else if (bucket === 3) {
          expect(res.headers.get("x-middleware-rewrite")).toContain("/404-workspace");
        } else {
          expect(res.status, `req ${i} should be 200`).toBe(200);
          expect(res.headers.get("x-middleware-next")).toBe("1");
        }
      }

      // Assert high performance: 500 async middleware calls completed within 2500ms
      expect(duration).toBeLessThan(2500);
    });
  });
});
