import { FABRIC_SCREENS } from "./fabric-screens";
import { FABRIC_MODULES, moduleHref } from "@spineworkspace/spine-fabric-ui";
import { allCustomerRoutes, PROPOSED_MANAGEMENT_DESTINATIONS } from "./navigation-catalog";
import { retiredConsoleRedirects } from "./legacy-platform-redirects";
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
  ["/network", "Ecosystem"],
  ["/network/mcp", "Runtime"],
  ["/environment", "Runtime"],
  ["/settings", "Administration"],
  ["/admin", "Control Board"],
  ["/admin/capabilities", "Control Board"],
  ["/adaptation", "Console"],
  ["/automations", "Console"],
  ["/configuration", "Console"],
  ["/configuration/versions/current", "Console"],
  ["/integrate/connections/default", "Console"],
  ["/govern", "Console"],
  ["/govern/approvals/xpl_fixture_review", "Governance"],
  ["/health", "Console"],
  ["/intelligence", "Console"],
  ["/login", "Console"],
  ["/memory", "Console"],
  ["/roles", "Console"],
  ["/security", "Console"],
  ["/usage", "Console"],
  // Domain work moved to the Workbench; these catch-all pages only redirect there.
  ["/customer-success", "Workbench relocation"],
  ["/customer-success/accounts", "Workbench relocation"],
  ["/technical-operations", "Workbench relocation"],
  ["/technical-operations/escalations", "Workbench relocation"],
];

const REDIRECTS: ReadonlyArray<[path: string, to: string]> = [
  ["/admin/access", "/account"],
  ["/connections/default", "/integrate/connections/default"],
  ["/approvals", "/govern/approvals"],
  ["/activation", "/integrate/activate"],
  ["/connectors", "/integrate"],
  ["/connections", "/integrate?view=connections"],
  ["/hosts", "/integrate/hosts"],
  ["/members", "/admin/members"],
  ["/runs", "/pipelines/runs"],
  ["/extensions", "/integrate/marketplace"],
  ["/context/mappings", "/configure/mappings"],
  ["/context/sources", "/context"],
  ["/fabric", "/context/fabric"],
  ["/marketplace", "/integrate/marketplace"],
  ["/governance", "/govern/approvals"],
  ["/platform", "/"],
  ["/platform/api-keys", "/developers/keys"],
  ["/onboarding", "/"],
];

/** Every concrete URL the Platform app serves, with dynamic segments expanded. */
export function platformRouteManifest(): PlatformRouteEntry[] {
  const entries: PlatformRouteEntry[] = [];

  for (const [path, area] of PAGES) entries.push({ path, kind: "page", area });

  for (const destination of Object.values(PROPOSED_MANAGEMENT_DESTINATIONS).flat())
    entries.push({ path: destination.route, kind: "page", area: "Operations" });

  for (const [path, redirectsTo] of REDIRECTS) {
    entries.push({ path, kind: "redirect", redirectsTo, area: "Redirects" });
  }

  for (const [path, redirectsTo] of Object.entries(retiredConsoleRedirects)) {
    entries.push({ path, kind: "redirect", redirectsTo, area: "Retired duplicates" });
  }

  for (const screen of FABRIC_SCREENS) {
    entries.push({ path: screen.path, kind: "page", area: "Configuration Fabric" });
  }
  for (const module of FABRIC_MODULES) {
    entries.push({ path: moduleHref(module, "/fabric"), kind: "page", area: "Spine Fabric" });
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

  const seen = new Set<string>();
  return entries.filter((entry) => {
    if (seen.has(entry.path)) return false;
    seen.add(entry.path);
    return true;
  });
}
