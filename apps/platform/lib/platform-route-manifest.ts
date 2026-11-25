import { FABRIC_SCREENS } from "./fabric-screens";
import { allCustomerRoutes, CONTROL_NAV_GROUP } from "./navigation-catalog";
import { PLATFORM_SECTIONS, resolvePlatformSection } from "./platform-sections";

export type PlatformRouteKind = "page" | "redirect";

export type PlatformRouteEntry = {
  path: string;
  kind: PlatformRouteKind;
  /** Present when kind is "redirect": where a request to `path` ends up. */
  redirectsTo?: string;
  area: string;
};

const PAGES: ReadonlyArray<[path: string, area: string]> = [
  ["/", "Overview"],
  ["/my-work", "Work"],
  ["/workspace", "Work"],
  ["/workbench", "Work"],
  ["/communications", "Work"],
  ["/onboarding", "Work"],
  ["/agents", "Ecosystem"],
  ["/network", "Ecosystem"],
  ["/network/mcp", "Runtime"],
  ["/environment", "Runtime"],
  ["/tenants", "Administration"],
  ["/settings", "Administration"],
  ["/admin", "Control Board"],
  ["/admin/tenants", "Control Board"],
  ["/admin/agents", "Control Board"],
  ["/admin/brain", "Control Board"],
  ["/admin/capabilities", "Control Board"],
  ["/architecture", "Documentation"],
  ["/estate", "Operator planning"],
  ["/estate/capabilities", "Operator planning"],
  ["/estate/commercial", "Operator planning"],
  ["/estate/cumulative-plan", "Operator planning"],
  ["/estate/intelligence", "Operator planning"],
  ["/estate/pricing", "Operator planning"],
  ["/adaptation", "Console"],
  ["/audit", "Console"],
  ["/automations", "Console"],
  ["/billing", "Console"],
  ["/configuration", "Console"],
  ["/configuration/versions/current", "Console"],
  ["/integrate/connections/default", "Console"],
  ["/context/quality", "Console"],
  ["/developer", "Console"],
  ["/govern", "Console"],
  ["/govern/approvals/xpl_fixture_review", "Governance"],
  ["/health", "Console"],
  ["/intelligence", "Console"],
  ["/knowledge", "Console"],
  ["/login", "Console"],
  ["/memory", "Console"],
  ["/organization", "Console"],
  ["/overview", "Console"],
  ["/roles", "Console"],
  ["/security", "Console"],
  ["/usage", "Console"],
  ["/workspaces", "Console"],
  ["/screens", "Console"],
  ["/customer-success", "Customer Success"],
  ["/customer-success/accounts/demo-uat-acme-acct-northwind", "Customer Success"],
  ["/technical-operations", "Technical operations"],
];

const REDIRECTS: ReadonlyArray<[path: string, to: string]> = [
  ["/twin", "/intelligence/twin"],
  ["/command-center", "/control"],
  ["/admin/access", "/account"],
  ["/connections/default", "/integrate/connections/default"],
  ["/approvals", "/govern/approvals"],
  ["/activation", "/integrate/activate"],
  ["/connectors", "/integrate"],
  ["/connections", "/integrate"],
  ["/hosts", "/integrate/hosts"],
  ["/members", "/admin/members"],
  ["/runs", "/pipelines/runs"],
  ["/extensions", "/integrate/marketplace"],
  ["/context/mappings", "/configure/mappings"],
  ["/context/sources", "/context"],
  ["/marketplace", "/integrate/marketplace"],
  ["/governance", "/govern/approvals"],
  ["/platform", "/overview"],
  ["/platform/api-keys", "/developers/keys"],
  ["/tailadmin-architecture", "/architecture"],
];

/** Every concrete URL the Platform app serves, with dynamic segments expanded. */
export function platformRouteManifest(): PlatformRouteEntry[] {
  const entries: PlatformRouteEntry[] = [];

  for (const [path, area] of PAGES) entries.push({ path, kind: "page", area });

  for (const [path, redirectsTo] of REDIRECTS) {
    entries.push({ path, kind: "redirect", redirectsTo, area: "Redirects" });
  }

  for (const screen of FABRIC_SCREENS) {
    entries.push({ path: screen.path, kind: "page", area: "Configuration Fabric" });
  }

  for (const id of PLATFORM_SECTIONS) {
    const redirectsTo = resolvePlatformSection(id)?.redirectTo;
    entries.push(
      redirectsTo
        ? { path: `/platform/${id}`, kind: "redirect", redirectsTo, area: "Platform sections" }
        : { path: `/platform/${id}`, kind: "page", area: "Platform sections" }
    );
  }

  for (const route of allCustomerRoutes()) {
    entries.push({ path: route, kind: "page", area: "Console" });
  }

  entries.push({ path: CONTROL_NAV_GROUP.route, kind: "page", area: "Control surfaces" });
  for (const destination of CONTROL_NAV_GROUP.destinations) {
    entries.push({ path: destination.route, kind: "page", area: "Control surfaces" });
  }

  const seen = new Set<string>();
  return entries.filter((entry) => {
    if (seen.has(entry.path)) return false;
    seen.add(entry.path);
    return true;
  });
}
