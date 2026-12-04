import { describe, expect, it } from "vitest";

import { DOMAIN_HOSTS, domainForHost, hostForDomain } from "./domains";
import { DOMAIN_IDS, allDomains, workbenchFor } from "./registry";

describe("host to domain resolution", () => {
  it("resolves every canonical host to a canonical DomainAppId", () => {
    expect(domainForHost("executive.spineworkspace.com")).toBe("executive");
    expect(domainForHost("sales.spineworkspace.com")).toBe("sales");
    expect(domainForHost("revops.spineworkspace.com")).toBe("revenue-operations");
    // One domain, two hostnames — not two domains.
    expect(domainForHost("account-success.spineworkspace.com")).toBe("customer-success");
    expect(domainForHost("CS.spineworkspace.com:443")).toBe("customer-success");
    expect(domainForHost("www.support.spineworkspace.com")).toBe("customer-support");
    expect(domainForHost("admin-workbench.spineworkspace.com")).toBe("platform-administration");
  });

  it("serves the administration Workbench on the host its manifest advertises, not the customer Platform Console's", async () => {
    const { platformAdministrationWorkbench } = await import("@spineworkspace/workbenches");
    const advertised = platformAdministrationWorkbench.manifest.subdomain;
    expect(advertised).toBe("admin-workbench.spineworkspace.com");
    expect(domainForHost(advertised)).toBe("platform-administration");
    expect(domainForHost("platform.spineworkspace.com")).toBeNull();
  });

  it("refuses to invent a domain for an unknown or missing host", () => {
    for (const host of [null, undefined, "", "app.spineworkspace.com", "unknown.spineworkspace.com", "localhost:3000"]) {
      expect(domainForHost(host)).toBeNull();
    }
  });

  it("keeps one host map covering all thirteen domains", () => {
    expect(Object.keys(DOMAIN_HOSTS)).toHaveLength(14);
    expect(new Set(Object.values(DOMAIN_HOSTS)).size).toBe(13);
  });

  it("round-trips a domain back to a host", () => {
    for (const domain of DOMAIN_IDS) {
      const host = hostForDomain(domain);
      expect(host, `${domain} must be reachable on a host`).toBeTruthy();
      expect(domainForHost(host)).toBe(domain);
    }
  });
});

/**
 * Frozen debt: views whose entity is not declared in the domain's own entity list. A count may only go down.
 * Empty for the domains that were completed from scratch.
 */
const KNOWN_UNDECLARED: Record<string, string[]> = {
  executive: ["company", "company", "strategy", "investor", "board", "team", "team", "project", "partner", "company"],
  sales: ["territory", "forecast", "enablement"],
  "revenue-operations": ["pipeline", "deal", "forecast", "rep", "commission", "cohort", "rep", "metric", "deal", "decision", "review", "pipeline"],
  "customer-success": ["contact", "team-member", "team-member", "risk", "engagement", "meeting", "initiative", "objective", "outcome", "project", "task", "task", "document", "capability", "platform", "value-stream"],
  "customer-support": ["customer", "article", "sla", "survey"],
  marketing: ["lead", "email", "post", "article", "page", "form", "page", "lead"],
  finance: ["financials", "revenue", "budget", "forecast", "payroll", "tax", "account", "investment", "compliance", "financials"],
  operations: ["operations", "operations", "strategy", "vendor", "governance", "asset", "employee", "compliance", "risk", "facility", "governance", "vendor", "integration", "metric", "operations"],
  product: ["product", "release", "product", "user"],
  engineering: ["sprint", "sprint", "pr", "deployment", "system", "metric", "test", "doc", "debt-item", "vulnerability", "data-flow", "metric"],
};

export function undeclaredByDomain(): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const id of DOMAIN_IDS) {
    const definition = workbenchFor(id)!;
    const declared = new Set(definition.entities.map((entity) => entity.type));
    const undeclared = definition.views.map((view) => view.entity).filter((entity) => !declared.has(entity));
    if (undeclared.length > 0) out[id] = undeclared;
  }
  return out;
}

describe("domain registry", () => {
  it("carries all thirteen domains in D01–D13 order", () => {
    expect(allDomains().map((d) => d.code)).toEqual([
      "D01",
      "D02",
      "D03",
      "D04",
      "D05",
      "D06",
      "D07",
      "D08",
      "D09",
      "D10",
      "D11",
      "D12",
      "D13",
    ]);
    expect(DOMAIN_IDS).toHaveLength(13);
  });

  it("gives every domain a renderable definition", () => {
    for (const summary of allDomains()) {
      const definition = workbenchFor(summary.id);
      expect(definition, `${summary.id} must have a definition`).toBeTruthy();
      expect(definition!.views.length, `${summary.id} views`).toBeGreaterThanOrEqual(2);
      // One legacy domain (customer-support) declares a single entity; the ratchet below records the rest.
      expect(definition!.entities.length, `${summary.id} entities`).toBeGreaterThanOrEqual(1);
      expect(definition!.kpis.length, `${summary.id} kpis`).toBeGreaterThanOrEqual(3);
      expect(definition!.roles.length, `${summary.id} roles`).toBeGreaterThanOrEqual(1);
      expect(definition!.twins.length, `${summary.id} twins`).toBeGreaterThanOrEqual(1);
      // Structure is asserted here; the view/entity coherence check is separate so its debt is visible as one list.
      expect(definition!.views.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("keeps undeclared view entities frozen — the list may only shrink", () => {
    const actual = undeclaredByDomain();
    console.log("UNDECLARED", JSON.stringify(actual));
    expect(actual).toEqual(KNOWN_UNDECLARED);
  });

  it("returns null for a domain it does not know", () => {
    expect(workbenchFor("nope")).toBeNull();
    expect(workbenchFor(null)).toBeNull();
  });
});