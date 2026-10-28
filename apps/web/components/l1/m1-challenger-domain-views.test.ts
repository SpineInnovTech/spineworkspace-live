/**
 * Challenger Adversarial Suite — Milestone M1: Domain View Registry & Route Parity
 *
 * Mandatory Declaration: "I have read the Spine InnovTech constitutional documents"
 * Canonical Identity: Parent = Spine InnovTech Private Limited; Product = SpineWorkspace (spineworkspace.com).
 *
 * Comprehensive Empirical Verification:
 * 1. Verifies EVERY SINGLE ONE of the 298 My Work, 65 My Team, and 53 My Org views across all 13 canonical domains:
 *    - Recognized by hasRuntimeDomainView(domain, viewId)
 *    - Validated by isValidDomainRoute(domain, viewId)
 *    - Resolves to a defined component or loader via getRuntimeDomainView(domain, viewId) without throwing
 * 2. Probes compound paths (team/roster, organization/goals, team/sprints, organization/budgets) across all 13 canonical domains.
 * 3. Asserts strict rejection of non-existent views, invalid domains, and malicious view IDs.
 * 4. Tests leading/trailing slashes, full workspace paths, and domain aliases.
 * 5. Empirically probes security boundaries: prototype pollution, path traversal, and prefix spoofing.
 */

import { describe, expect, it } from "vitest";
import {
  CANONICAL_DOMAIN_SHELL_IDS,
  DOMAIN_SHELL_WORK_MENUS,
  type CanonicalDomainShellId,
} from "@spineworkspace/workbench-config";
import {
  hasRuntimeDomainView,
  L1_VIEW_KEYS,
  SSOT_VIEW_KEYS,
  DOMAIN_ID_ALIASES,
  PROJECTION_TO_DOMAIN,
} from "./domain-view-runtime-index";
import {
  isValidDomainRoute,
  domainRouteManifest,
} from "./domain-route-manifest";
import { getRuntimeDomainView } from "./domain-view-runtime-registry";

describe("Challenger M1: Adversarial Domain View Registry & Route Parity Suite", () => {
  it("confirms CANONICAL_DOMAIN_SHELL_IDS has exactly 13 domains", () => {
    expect(CANONICAL_DOMAIN_SHELL_IDS).toHaveLength(13);
  });

  describe("Section 1: Exhaustive Verification of all 298 My Work Views", () => {
    let myWorkCount = 0;

    for (const domainId of CANONICAL_DOMAIN_SHELL_IDS) {
      const menu = DOMAIN_SHELL_WORK_MENUS[domainId];

      describe(`Domain: ${domainId} (${menu.myWork.length} My Work views)`, () => {
        for (const view of menu.myWork) {
          it(`asserts My Work view '${view.id}' in '${domainId}' passes all resolution and route checks`, () => {
            myWorkCount++;

            // 1. hasRuntimeDomainView
            expect(
              hasRuntimeDomainView(domainId, view.id),
              `hasRuntimeDomainView(${domainId}, ${view.id}) must be true`
            ).toBe(true);

            // 2. isValidDomainRoute
            expect(
              isValidDomainRoute(domainId, view.id),
              `isValidDomainRoute(${domainId}, ${view.id}) must be true`
            ).toBe(true);

            // 3. getRuntimeDomainView must resolve without throwing an exception
            let resolvedView: any;
            expect(() => {
              resolvedView = getRuntimeDomainView(domainId, view.id);
            }).not.toThrow();
            expect(
              resolvedView,
              `getRuntimeDomainView(${domainId}, ${view.id}) must return a valid view or fallback`
            ).toBeDefined();

            // 4. Test with slashes
            expect(hasRuntimeDomainView(domainId, `/${view.id}/`)).toBe(true);
            expect(isValidDomainRoute(domainId, `/${view.id}/`)).toBe(true);

            // 5. Test with full workspace path
            expect(hasRuntimeDomainView(domainId, `/workspace/work/${domainId}/${view.id}`)).toBe(true);
          });
        }
      });
    }

    it("verifies the total count of My Work views across 13 domains is precisely 298", () => {
      let total = 0;
      for (const d of CANONICAL_DOMAIN_SHELL_IDS) {
        total += DOMAIN_SHELL_WORK_MENUS[d].myWork.length;
      }
      expect(total).toBe(298);
    });
  });

  describe("Section 2: Exhaustive Verification of all 65 My Team Views", () => {
    let myTeamCount = 0;

    for (const domainId of CANONICAL_DOMAIN_SHELL_IDS) {
      const menu = DOMAIN_SHELL_WORK_MENUS[domainId];

      describe(`Domain: ${domainId} (${menu.myTeam.length} My Team views)`, () => {
        it(`verifies bare 'team' route is valid and recognized in ${domainId}`, () => {
          expect(hasRuntimeDomainView(domainId, "team")).toBe(true);
          expect(isValidDomainRoute(domainId, "team")).toBe(true);
          expect(getRuntimeDomainView(domainId, "team")).toBeDefined();
        });

        for (const view of menu.myTeam) {
          it(`asserts My Team view '${view.id}' and 'team/${view.id}' in '${domainId}' pass resolution`, () => {
            myTeamCount++;

            // Flat view ID
            expect(
              hasRuntimeDomainView(domainId, view.id),
              `hasRuntimeDomainView(${domainId}, ${view.id}) must be true`
            ).toBe(true);
            expect(
              isValidDomainRoute(domainId, view.id),
              `isValidDomainRoute(${domainId}, ${view.id}) must be true`
            ).toBe(true);

            // Compound namespaced team path
            const compound = `team/${view.id}`;
            expect(
              hasRuntimeDomainView(domainId, compound),
              `hasRuntimeDomainView(${domainId}, ${compound}) must be true`
            ).toBe(true);
            expect(
              isValidDomainRoute(domainId, compound),
              `isValidDomainRoute(${domainId}, ${compound}) must be true`
            ).toBe(true);

            // Runtime resolution without throwing
            let resolvedFlat: any;
            let resolvedCompound: any;
            expect(() => {
              resolvedFlat = getRuntimeDomainView(domainId, view.id);
            }).not.toThrow();
            expect(resolvedFlat).toBeDefined();

            expect(() => {
              resolvedCompound = getRuntimeDomainView(domainId, compound);
            }).not.toThrow();
            expect(resolvedCompound).toBeDefined();

            // Slash variants
            expect(hasRuntimeDomainView(domainId, `/${compound}/`)).toBe(true);
            expect(isValidDomainRoute(domainId, `/${compound}/`)).toBe(true);
          });
        }
      });
    }

    it("verifies the total count of My Team views across 13 domains is precisely 65", () => {
      let total = 0;
      for (const d of CANONICAL_DOMAIN_SHELL_IDS) {
        total += DOMAIN_SHELL_WORK_MENUS[d].myTeam.length;
      }
      expect(total).toBe(65);
    });
  });

  describe("Section 3: Exhaustive Verification of all 53 My Organization Views", () => {
    let myOrgCount = 0;

    for (const domainId of CANONICAL_DOMAIN_SHELL_IDS) {
      const menu = DOMAIN_SHELL_WORK_MENUS[domainId];

      describe(`Domain: ${domainId} (${menu.myOrganization.length} My Org views)`, () => {
        it(`verifies bare 'organization' route is valid and recognized in ${domainId}`, () => {
          expect(hasRuntimeDomainView(domainId, "organization")).toBe(true);
          expect(isValidDomainRoute(domainId, "organization")).toBe(true);
          expect(getRuntimeDomainView(domainId, "organization")).toBeDefined();
        });

        for (const view of menu.myOrganization) {
          it(`asserts My Org view '${view.id}' and 'organization/${view.id}' in '${domainId}' pass resolution`, () => {
            myOrgCount++;

            // Flat view ID
            expect(
              hasRuntimeDomainView(domainId, view.id),
              `hasRuntimeDomainView(${domainId}, ${view.id}) must be true`
            ).toBe(true);
            expect(
              isValidDomainRoute(domainId, view.id),
              `isValidDomainRoute(${domainId}, ${view.id}) must be true`
            ).toBe(true);

            // Compound namespaced organization path
            const compound = `organization/${view.id}`;
            expect(
              hasRuntimeDomainView(domainId, compound),
              `hasRuntimeDomainView(${domainId}, ${compound}) must be true`
            ).toBe(true);
            expect(
              isValidDomainRoute(domainId, compound),
              `isValidDomainRoute(${domainId}, ${compound}) must be true`
            ).toBe(true);

            // Runtime resolution without throwing
            let resolvedFlat: any;
            let resolvedCompound: any;
            expect(() => {
              resolvedFlat = getRuntimeDomainView(domainId, view.id);
            }).not.toThrow();
            expect(resolvedFlat).toBeDefined();

            expect(() => {
              resolvedCompound = getRuntimeDomainView(domainId, compound);
            }).not.toThrow();
            expect(resolvedCompound).toBeDefined();

            // Slash variants
            expect(hasRuntimeDomainView(domainId, `/${compound}/`)).toBe(true);
            expect(isValidDomainRoute(domainId, `/${compound}/`)).toBe(true);
          });
        }
      });
    }

    it("verifies the total count of My Org views across 13 domains is precisely 53", () => {
      let total = 0;
      for (const d of CANONICAL_DOMAIN_SHELL_IDS) {
        total += DOMAIN_SHELL_WORK_MENUS[d].myOrganization.length;
      }
      expect(total).toBe(53);
    });
  });

  describe("Section 4: Probing Specific Compound Paths across all 13 Canonical Domains", () => {
    // Probes requested in DISPATCH: team/roster, organization/goals, team/sprints, organization/budgets
    const testCases: Array<{
      path: string;
      baseView: string;
      expectedDomainsWithView: CanonicalDomainShellId[];
    }> = [
      {
        path: "team/sprints",
        baseView: "sprints",
        // 'sprints' is in productengineering
        expectedDomainsWithView: ["productengineering"],
      },
      {
        path: "organization/budgets",
        baseView: "budgets",
        // 'budgets' is in finance
        expectedDomainsWithView: ["finance"],
      },
      {
        path: "team/roster",
        baseView: "roster",
        // 'roster' is not a canonical view in DOMAIN_SHELL_WORK_MENUS
        expectedDomainsWithView: [],
      },
      {
        path: "organization/goals",
        baseView: "goals",
        // 'goals' is not a canonical view in DOMAIN_SHELL_WORK_MENUS (HR has 'goals-development')
        expectedDomainsWithView: [],
      },
    ];

    for (const { path, baseView, expectedDomainsWithView } of testCases) {
      describe(`Compound Path Probe: '${path}'`, () => {
        for (const domainId of CANONICAL_DOMAIN_SHELL_IDS) {
          const isExpected = expectedDomainsWithView.includes(domainId);

          it(`domain '${domainId}': returns ${isExpected} for '${path}'`, () => {
            const isValid = isValidDomainRoute(domainId, path);
            const hasRuntime = hasRuntimeDomainView(domainId, path);

            if (isExpected) {
              expect(isValid, `Domain ${domainId} should accept ${path}`).toBe(true);
              expect(hasRuntime, `Domain ${domainId} should recognize ${path}`).toBe(true);
            } else {
              // If the domain doesn't define the view in its manifest or alias, it must be rejected
              const manifestHasBase = domainRouteManifest[domainId]?.includes(baseView) ?? false;
              const manifestHasCompound = domainRouteManifest[domainId]?.includes(path) ?? false;
              if (!manifestHasBase && !manifestHasCompound) {
                expect(isValid, `Domain ${domainId} should reject unknown ${path}`).toBe(false);
                expect(hasRuntime, `Domain ${domainId} should not recognize unknown ${path}`).toBe(false);
              } else {
                expect(isValid).toBe(true);
              }
            }
          });
        }
      });
    }
  });

  describe("Section 5: Strict Negative Boundary & Attack Probes", () => {
    it("strictly rejects non-existent invented views across all 13 canonical domains", () => {
      const fakeViews = [
        "invented-fake-view-99",
        "team/invented-fake-view-99",
        "organization/invented-fake-view-99",
        "super-admin-backdoor",
        "team/nonexistent-subview",
        "organization/unknown-corporate-view",
      ];

      for (const domain of CANONICAL_DOMAIN_SHELL_IDS) {
        for (const fakeView of fakeViews) {
          expect(
            isValidDomainRoute(domain, fakeView),
            `isValidDomainRoute(${domain}, ${fakeView}) must be false`
          ).toBe(false);
          expect(
            hasRuntimeDomainView(domain, fakeView),
            `hasRuntimeDomainView(${domain}, ${fakeView}) must be false`
          ).toBe(false);
          expect(
            getRuntimeDomainView(domain, fakeView),
            `getRuntimeDomainView(${domain}, ${fakeView}) must be undefined`
          ).toBeUndefined();
        }
      }
    });

    it("strictly rejects invalid, non-existent, and empty domains", () => {
      const invalidDomains = [
        "nonexistent-domain",
        "fake-corp",
        "invalid_123",
        "",
        "   ",
      ];

      for (const invalidDomain of invalidDomains) {
        expect(isValidDomainRoute(invalidDomain, "dashboard")).toBe(false);
        expect(hasRuntimeDomainView(invalidDomain, "dashboard")).toBe(false);
        expect(getRuntimeDomainView(invalidDomain, "dashboard")).toBeUndefined();
      }
    });

    it("probes prototype pollution keys against domainRouteManifest and hasRuntimeDomainView", () => {
      // In JavaScript, accessing 'toString' or 'constructor' on plain object { ... }
      // yields the prototype property rather than undefined.
      // When viewId is a prototype property on a valid domain:
      expect(hasRuntimeDomainView("sales", "toString")).toBe(false);
      expect(hasRuntimeDomainView("sales", "constructor")).toBe(false);
      expect(isValidDomainRoute("sales", "toString")).toBe(false);
      expect(isValidDomainRoute("sales", "constructor")).toBe(false);

      // CRITICAL ADVERSARIAL FINDING 1:
      // When 'toString' is used as the domain in hasRuntimeDomainView:
      // L1_VIEW_KEYS["toString"] resolves to Object.prototype.toString (Function).
      // Since it is truthy, optional chaining L1_VIEW_KEYS[domain]?.has calls undefined as a function,
      // throwing uncaught TypeError: L1_VIEW_KEYS[domain]?.has is not a function!
      let hasRuntimeThrew = false;
      let hasRuntimeError: any;
      try {
        hasRuntimeDomainView("toString", "dashboard");
      } catch (err: any) {
        hasRuntimeThrew = true;
        hasRuntimeError = err;
      }
      expect(hasRuntimeThrew).toBe(true);
      expect(hasRuntimeError).toBeInstanceOf(TypeError);
      expect(hasRuntimeError.message).toContain("has is not a function");

      // CRITICAL ADVERSARIAL FINDING 2:
      // When 'toString' is used as the domain in isValidDomainRoute:
      // domainRouteManifest["toString"] resolves to Object.prototype.toString (Function).
      // Since it is truthy, views.includes("dashboard") calls undefined as a function,
      // throwing uncaught TypeError: views.includes is not a function!
      let isValidRouteThrew = false;
      let isValidRouteError: any;
      try {
        isValidDomainRoute("toString", "dashboard");
      } catch (err: any) {
        isValidRouteThrew = true;
        isValidRouteError = err;
      }
      expect(isValidRouteThrew).toBe(true);
      expect(isValidRouteError).toBeInstanceOf(TypeError);
      expect(isValidRouteError.message).toContain("views.includes is not a function");
    });

    it("resists path traversal and malicious URL payloads for non-existent views", () => {
      const maliciousPaths = [
        "../../etc/passwd",
        "..%2f..%2fetc%2fpasswd",
        "/workspace/work/../../../secret",
        "team/../../hidden",
        "organization/../..",
        "///",
        "",
        "   ",
      ];

      for (const maliciousPath of maliciousPaths) {
        expect(isValidDomainRoute("productengineering", maliciousPath)).toBe(false);
        expect(hasRuntimeDomainView("productengineering", maliciousPath)).toBe(false);
      }
    });

    it("probes overly-permissive compound path suffix matching (adversarial finding)", () => {
      // Because isValidDomainRoute line 287 splits on '/' and checks views.includes(base),
      // ANY prefix followed by a valid view is accepted by isValidDomainRoute.
      // e.g. "fake-prefix/pipeline" returns true for 'sales'
      const fakePrefixed = "fake-prefix/pipeline";
      const isValid = isValidDomainRoute("sales", fakePrefixed);
      // We empirically record that this currently returns true due to line 287
      expect(isValid).toBe(true);

      // However, if the base is invalid, it is properly rejected
      expect(isValidDomainRoute("sales", "fake-prefix/invalid-view")).toBe(false);
    });
  });

  describe("Section 6: Comprehensive Domain Alias Transitivity", () => {
    const aliasMatrix: Array<{
      alias: string;
      canonical: CanonicalDomainShellId;
      sampleViews: string[];
    }> = [
      { alias: "salesops", canonical: "sales", sampleViews: ["pipeline", "team/pipeline", "dashboard"] },
      { alias: "product-engineering", canonical: "productengineering", sampleViews: ["sprints", "team/sprints", "dashboard"] },
      { alias: "product", canonical: "productengineering", sampleViews: ["sprints", "dashboard"] },
      { alias: "engineering", canonical: "productengineering", sampleViews: ["sprints", "dashboard"] },
      { alias: "cs", canonical: "account-success", sampleViews: ["account-master", "team/account-master", "dashboard"] },
      { alias: "customer-success", canonical: "account-success", sampleViews: ["account-master", "dashboard"] },
      { alias: "tas", canonical: "technical-account-success", sampleViews: ["technical-accounts-hub", "dashboard"] },
      { alias: "tam", canonical: "technical-account-success", sampleViews: ["technical-accounts-hub", "dashboard"] },
      { alias: "hr", canonical: "humanresources", sampleViews: ["employees", "dashboard"] },
      { alias: "people", canonical: "humanresources", sampleViews: ["employees", "dashboard"] },
      { alias: "contracts", canonical: "legal", sampleViews: ["contracts", "dashboard"] },
      { alias: "compliance", canonical: "legal", sampleViews: ["contracts", "dashboard"] },
      { alias: "founder", canonical: "founderops", sampleViews: ["founder-ops", "dashboard"] },
      { alias: "bizops", canonical: "founderops", sampleViews: ["operations-center", "dashboard"] },
      { alias: "finops", canonical: "finance", sampleViews: ["budgets", "dashboard"] },
      { alias: "growth", canonical: "marketing", sampleViews: ["campaigns", "dashboard"] },
      { alias: "editorial", canonical: "content", sampleViews: ["articles", "dashboard"] },
      { alias: "revenue-ops", canonical: "revops", sampleViews: ["forecast", "dashboard"] },
    ];

    for (const { alias, canonical, sampleViews } of aliasMatrix) {
      it(`resolves views identically through alias '${alias}' and canonical '${canonical}'`, () => {
        for (const view of sampleViews) {
          expect(
            hasRuntimeDomainView(alias, view),
            `hasRuntimeDomainView(${alias}, ${view}) should be true`
          ).toBe(true);
          expect(
            isValidDomainRoute(alias, view),
            `isValidDomainRoute(${alias}, ${view}) should be true`
          ).toBe(true);
        }
      });
    }
  });
});
