import { describe, expect, it } from "vitest";
import { readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

import {
  DOMAIN_VIEWS_SSOT,
  domainViewsImportPath,
  listDomainViewsForDomain,
} from "./domain-views-ssot";
import { DOMAIN_VIEW_PACKAGES } from "./domain-views-catalog";
import { domainRouteManifest } from "@/components/l1/domain-route-manifest";

const domainViewsRoot = join(process.cwd(), "components/domain-views");
const l1Root = join(process.cwd(), "components/l1");

const VIEW_ID_FILENAME_EXCEPTIONS = new Set([
  "intelligence-center",
  "strategic-account-success",
  "csm-accounts-hub",
  "product-views",
]);

function viewIdFromFilename(filename: string): string | null {
  if (!filename.endsWith(".tsx") || filename.endsWith(".test.tsx")) return null;
  let id = filename.slice(0, -".tsx".length);
  if (id.endsWith("-view")) id = id.slice(0, -"-view".length);
  return id;
}

function scanViewsRoot(baseRoot: string): Record<string, string[]> {
  const ssot: Record<string, string[]> = {};
  if (!existsSync(baseRoot)) return ssot;
  for (const name of readdirSync(baseRoot)) {
    const domainPath = join(baseRoot, name);
    if (!statSync(domainPath).isDirectory()) continue;
    if (name.startsWith(".") || name === "views" || name === "workbench") continue;
    const viewsDir = join(domainPath, "views");
    if (!existsSync(viewsDir) || !statSync(viewsDir).isDirectory()) continue;
    const ids = readdirSync(viewsDir)
      .map(viewIdFromFilename)
      .filter((id): id is string => Boolean(id))
      .sort();
    ssot[name] = ids;
  }
  return ssot;
}

function mergeSsot(primary: Record<string, string[]>, supplement: Record<string, string[]>) {
  const merged = { ...primary };
  for (const [domain, ids] of Object.entries(supplement)) {
    const set = new Set(merged[domain] ?? []);
    for (const id of ids) set.add(id);
    merged[domain] = [...set].sort();
  }
  return merged;
}

function resolveViewFile(domain: string, viewId: string): string | null {
  const viewsDir = join(domainViewsRoot, domain, "views");
  const file = VIEW_ID_FILENAME_EXCEPTIONS.has(viewId)
    ? `${viewId}.tsx`
    : `${viewId}-view.tsx`;
  if (existsSync(join(viewsDir, file))) return file;
  if (existsSync(join(viewsDir, `${viewId}.tsx`))) return `${viewId}.tsx`;
  return null;
}

describe("domain-views filesystem SSOT", () => {
  it("generated SSOT matches domain-views/*/views merged with l1-only shims", () => {
    const expected = mergeSsot(scanViewsRoot(domainViewsRoot), scanViewsRoot(l1Root));
    expect(DOMAIN_VIEWS_SSOT).toEqual(expected);
  });

  it("every SSOT view id resolves under domain-views/<domain>/views/", () => {
    for (const [domain, views] of Object.entries(DOMAIN_VIEWS_SSOT)) {
      for (const viewId of views) {
        expect(resolveViewFile(domain, viewId), `${domain}/${viewId}`).toBeTruthy();
      }
    }
  });

  it("SSOT domains include all filesystem views in domain route manifest", () => {
    for (const domain of Object.keys(DOMAIN_VIEWS_SSOT)) {
      const manifestViews = new Set(domainRouteManifest[domain] ?? []);
      for (const viewId of listDomainViewsForDomain(domain)) {
        expect(manifestViews.has(viewId), `${domain}/${viewId} missing from manifest`).toBe(true);
      }
    }
  });

  it("view SSOT domains are catalog packages with views/", () => {
    for (const domain of Object.keys(DOMAIN_VIEWS_SSOT)) {
      const pkg = DOMAIN_VIEW_PACKAGES[domain];
      expect(pkg?.hasViewsDir, `${domain} missing from catalog or views/`).toBe(true);
    }
  });

  it("domainViewsImportPath targets domain-views views tree", () => {
    expect(domainViewsImportPath("finance", "revenue")).toBe(
      "@/components/domain-views/finance/views/revenue-view"
    );
    expect(domainViewsImportPath("account-success", "cs-today")).toBe(
      "@/components/domain-views/account-success/views/cs-today-view"
    );
    expect(domainViewsImportPath("account-success", "intelligence-center")).toBe(
      "@/components/domain-views/account-success/views/intelligence-center"
    );
  });
});
