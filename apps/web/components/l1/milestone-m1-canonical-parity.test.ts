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
} from "./domain-view-runtime-index";
import {
  isValidDomainRoute,
  domainRouteManifest,
} from "./domain-route-manifest";
import { TELEPORT_DOMAINS } from "../shell/teleport-switcher";

describe("Milestone M1 — Canonical 13-Domain Parity & IA Route Resolution", () => {
  it("verifies exact domain count in CANONICAL_DOMAIN_SHELL_IDS", () => {
    expect(CANONICAL_DOMAIN_SHELL_IDS).toHaveLength(13);
  });

  describe("1. Verify all 298 My Work views across all 13 domains", () => {
    let totalMyWorkCount = 0;

    for (const domainId of CANONICAL_DOMAIN_SHELL_IDS) {
      const menu = DOMAIN_SHELL_WORK_MENUS[domainId];

      it(`resolves all ${menu.myWork.length} My Work views for ${domainId}`, () => {
        totalMyWorkCount += menu.myWork.length;
        for (const view of menu.myWork) {
          expect(
            hasRuntimeDomainView(domainId, view.id),
            `hasRuntimeDomainView(${domainId}, ${view.id})`
          ).toBe(true);
          expect(
            isValidDomainRoute(domainId, view.id),
            `isValidDomainRoute(${domainId}, ${view.id})`
          ).toBe(true);
        }
      });
    }

    it("verifies cumulative My Work count reaches exactly 298", () => {
      let count = 0;
      for (const d of CANONICAL_DOMAIN_SHELL_IDS) {
        count += DOMAIN_SHELL_WORK_MENUS[d].myWork.length;
      }
      expect(count).toBe(298);
    });
  });

  describe("2. Verify all 65 My Team views across all 13 domains", () => {
    let totalTeamCount = 0;

    for (const domainId of CANONICAL_DOMAIN_SHELL_IDS) {
      const menu = DOMAIN_SHELL_WORK_MENUS[domainId];

      it(`resolves all ${menu.myTeam.length} My Team views (flat, team/*, and bare team) for ${domainId}`, () => {
        totalTeamCount += menu.myTeam.length;
        // Bare "team"
        expect(hasRuntimeDomainView(domainId, "team")).toBe(true);
        expect(isValidDomainRoute(domainId, "team")).toBe(true);

        for (const view of menu.myTeam) {
          // Flat
          expect(hasRuntimeDomainView(domainId, view.id)).toBe(true);
          // Compound namespaced
          expect(hasRuntimeDomainView(domainId, `team/${view.id}`)).toBe(true);
          expect(isValidDomainRoute(domainId, `team/${view.id}`)).toBe(true);
        }
      });
    }

    it("verifies cumulative My Team count reaches exactly 65", () => {
      let count = 0;
      for (const d of CANONICAL_DOMAIN_SHELL_IDS) {
        count += DOMAIN_SHELL_WORK_MENUS[d].myTeam.length;
      }
      expect(count).toBe(65);
    });
  });

  describe("3. Verify all 53 My Organization views across all 13 domains", () => {
    for (const domainId of CANONICAL_DOMAIN_SHELL_IDS) {
      const menu = DOMAIN_SHELL_WORK_MENUS[domainId];

      it(`resolves all ${menu.myOrganization.length} My Org views for ${domainId}`, () => {
        // Bare "organization"
        expect(hasRuntimeDomainView(domainId, "organization")).toBe(true);
        expect(isValidDomainRoute(domainId, "organization")).toBe(true);

        for (const view of menu.myOrganization) {
          expect(hasRuntimeDomainView(domainId, view.id)).toBe(true);
          expect(hasRuntimeDomainView(domainId, `organization/${view.id}`)).toBe(true);
          expect(isValidDomainRoute(domainId, `organization/${view.id}`)).toBe(true);
        }
      });
    }

    it("verifies cumulative My Organization count reaches exactly 53", () => {
      let count = 0;
      for (const d of CANONICAL_DOMAIN_SHELL_IDS) {
        count += DOMAIN_SHELL_WORK_MENUS[d].myOrganization.length;
      }
      expect(count).toBe(53);
    });
  });

  describe("4. Slashes & Compound Subpath Normalization", () => {
    it("handles leading, trailing, and redundant slashes in viewId", () => {
      expect(hasRuntimeDomainView("sales", "/pipeline/")).toBe(true);
      expect(hasRuntimeDomainView("sales", "///team/pipeline///")).toBe(true);
      expect(hasRuntimeDomainView("sales", "/workspace/work/sales/team/pipeline")).toBe(true);

      expect(isValidDomainRoute("sales", "/pipeline/")).toBe(true);
      expect(isValidDomainRoute("sales", "///team/pipeline///")).toBe(true);
    });
  });

  describe("5. Domain Aliasing & Transitivity", () => {
    it("resolves canonical views through known aliases", () => {
      expect(hasRuntimeDomainView("salesops", "pipeline")).toBe(true);
      expect(hasRuntimeDomainView("salesops", "team/pipeline")).toBe(true);
      expect(isValidDomainRoute("salesops", "pipeline")).toBe(true);
      expect(isValidDomainRoute("salesops", "team/pipeline")).toBe(true);

      expect(hasRuntimeDomainView("product-engineering", "sprints")).toBe(true);
      expect(hasRuntimeDomainView("product-engineering", "team/sprints")).toBe(true);
      expect(isValidDomainRoute("product-engineering", "sprints")).toBe(true);
      expect(isValidDomainRoute("product-engineering", "team/sprints")).toBe(true);

      expect(hasRuntimeDomainView("cs", "csm-accounts-hub")).toBe(true);
      expect(isValidDomainRoute("cs", "csm-accounts-hub")).toBe(true);

      expect(hasRuntimeDomainView("hr", "employees")).toBe(true);
      expect(isValidDomainRoute("hr", "employees")).toBe(true);
    });
  });

  describe("6. Negative Boundary Probes", () => {
    it("returns false for nonexistent views or invalid domains", () => {
      expect(hasRuntimeDomainView("sales", "nonexistent-fake-view")).toBe(false);
      expect(isValidDomainRoute("sales", "nonexistent-fake-view")).toBe(false);

      expect(hasRuntimeDomainView("fake-domain", "dashboard")).toBe(false);
      expect(isValidDomainRoute("fake-domain", "dashboard")).toBe(false);
    });
  });

  describe("7. Teleport Switcher Domain Index Synchronization", () => {
    it("indexes all 18 domains with live valid primary views", () => {
      expect(TELEPORT_DOMAINS.length).toBe(18);
      for (const td of TELEPORT_DOMAINS) {
        expect(td.views.length).toBeGreaterThan(0);
        for (const v of td.views) {
          expect(v.id).toBeTruthy();
          expect(v.label).toBeTruthy();
          expect(v.path).toBeTruthy();
        }
      }
    });
  });
});
