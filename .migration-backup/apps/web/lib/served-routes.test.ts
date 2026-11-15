import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { LEGACY_PRODUCT_ROUTES, canonicalProductPath } from "@spineworkspace/workbench-config";

const WEB_ROOT = fileURLToPath(new URL("..", import.meta.url));
const APP_DIR = join(WEB_ROOT, "app");
const ROUTE_FILE = /^(page|route)\.(tsx?|jsx?)$/;

function segmentPattern(segment: string): string | null {
  if (/^\(.+\)$/.test(segment) || segment.startsWith("@")) return null;
  if (/^\[\[\.\.\..+\]\]$/.test(segment)) return "(?:/.+)?";
  if (/^\[\.\.\..+\]$/.test(segment)) return "/.+";
  if (/^\[.+\]$/.test(segment)) return "/[^/]+";
  return `/${segment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`;
}

function collectServedRoutes(dir: string, segments: string[] = []): RegExp[] {
  const routes: RegExp[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (entry.name.startsWith("_") || entry.name === "node_modules") continue;
      routes.push(...collectServedRoutes(join(dir, entry.name), [...segments, entry.name]));
    } else if (ROUTE_FILE.test(entry.name)) {
      const pattern = segments.map(segmentPattern).filter((part): part is string => part !== null).join("");
      routes.push(new RegExp(`^${pattern || "/"}$`));
    }
  }
  return routes;
}

const SERVED = collectServedRoutes(APP_DIR);
const isServed = (target: string) => {
  const pathname = target.split(/[?#]/, 1)[0].replace(/\/$/, "") || "/";
  return SERVED.some((route) => route.test(pathname));
};

function redirectDestinations(): string[] {
  const source = readFileSync(join(WEB_ROOT, "next.config.mjs"), "utf8");
  const block = source.slice(source.indexOf("async redirects()"), source.indexOf("async rewrites()"));
  // `:path*` also matches the empty path, so the wildcard's base route must be served.
  return [...block.matchAll(/destination:\s*"([^"]+)"/g)].map(([, destination]) =>
    destination.replace(/\/:[a-zA-Z]+\*/g, "").replace(/:[a-zA-Z]+\+?/g, "param")
  );
}

describe("served route ownership", () => {
  it("discovers the app route tree", () => {
    expect(isServed("/login")).toBe(true);
    expect(isServed("/platform/integration-manager")).toBe(true);
    expect(isServed("/definitely-not-a-route/x/y")).toBe(false);
  });

  it.each(redirectDestinations())("next.config redirect destination %s is served", (destination) => {
    expect(isServed(destination)).toBe(true);
  });

  it.each(Object.keys(LEGACY_PRODUCT_ROUTES))("legacy alias %s resolves to a served route", (alias) => {
    const resolved = canonicalProductPath(alias);
    expect(resolved, `${alias} was rejected`).not.toBeNull();
    expect(isServed(resolved!), `${alias} -> ${resolved}`).toBe(true);
  });
});
