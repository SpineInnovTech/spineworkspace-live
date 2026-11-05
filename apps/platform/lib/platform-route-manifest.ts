import { adminSurfaceIds } from "./admin-data";
import { FABRIC_SCREENS } from "./fabric-screens";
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
  ["/platform", "Overview"],
  ["/my-work", "Work"],
  ["/workspace", "Work"],
  ["/workbench", "Work"],
  ["/communications", "Work"],
  ["/onboarding", "Work"],
  ["/marketplace", "Ecosystem"],
  ["/platform/integration-manager", "Ecosystem"],
  ["/agents", "Ecosystem"],
  ["/network", "Ecosystem"],
  ["/network/mcp", "Runtime"],
  ["/environment", "Runtime"],
  ["/governance", "Governance"],
  ["/tenants", "Administration"],
  ["/settings", "Administration"],
  ["/platform/api-keys", "Administration"],
  ["/admin", "Control Board"],
  ["/admin/tenants", "Control Board"],
  ["/admin/agents", "Control Board"],
  ["/admin/brain", "Control Board"],
  ["/admin/capabilities", "Control Board"],
  ["/architecture", "Documentation"],
  ["/tailadmin-architecture", "Documentation"],
];

const REDIRECTS: ReadonlyArray<[path: string, to: string]> = [
  ["/approvals", "/governance"],
  ["/connectors", "/platform/integration-manager"],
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

  for (const id of adminSurfaceIds) {
    entries.push({ path: `/control/${id}`, kind: "page", area: "Control surfaces" });
  }

  const seen = new Set<string>();
  return entries.filter((entry) => {
    if (seen.has(entry.path)) return false;
    seen.add(entry.path);
    return true;
  });
}
