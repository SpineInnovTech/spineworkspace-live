import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  LEGACY_MARKETING_REDIRECTS,
  MARKETING_LANDING_HOSTS,
  PUBLIC_SOLUTIONS,
  SOLUTION_GROUPS,
} from "./solution-taxonomy";

const marketingRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("publishes unique solution identifiers and canonical paths", () => {
  assert.equal(new Set(PUBLIC_SOLUTIONS.map(({ id }) => id)).size, PUBLIC_SOLUTIONS.length);
  assert.equal(
    new Set(PUBLIC_SOLUTIONS.map(({ href }) => href)).size,
    PUBLIC_SOLUTIONS.length - 1,
    "Finance intentionally appears once by function and once by industry"
  );
  assert.ok(PUBLIC_SOLUTIONS.every(({ href }) => href.startsWith("/solutions/")));
});

test("grounds every requested public workspace association", () => {
  const aliases = new Map(
    PUBLIC_SOLUTIONS.flatMap((solution) =>
      ("workspaceAssociations" in solution ? solution.workspaceAssociations : []).map(
        (alias) => [alias, solution.href] as const
      )
    )
  );

  assert.equal(aliases.get("account-success"), "/solutions/customer-success");
  assert.equal(aliases.get("tam"), "/solutions/customer-success");
  assert.equal(aliases.get("cs"), "/solutions/customer-success");
  assert.equal(aliases.get("founder"), "/solutions/founders");
  assert.equal(aliases.get("business-intelligence"), "/solutions/finance");
  assert.equal(aliases.get("finance"), "/solutions/finance");
  assert.equal(aliases.get("operations"), "/solutions/operations");
  assert.equal(aliases.get("ops"), "/solutions/operations");
  assert.equal(aliases.get("engineering"), "/solutions/product-engineering");
  assert.equal(aliases.get("product"), "/solutions/saas");
  assert.equal(aliases.get("revops"), "/solutions/revops");
  assert.equal(aliases.get("knowledge-management"), "/solutions/memoryandknowledge");
  assert.equal(aliases.get("support"), "/solutions/customer-support");
});

test("keeps internal-only projections out of public marketing", () => {
  const publicAliases: readonly string[] = PUBLIC_SOLUTIONS.flatMap((solution) =>
    "workspaceAssociations" in solution ? solution.workspaceAssociations : []
  );
  assert.ok(!publicAliases.includes("brandstore"));
  assert.ok(!publicAliases.includes("book-of-records"));
});

test("legacy marketing redirects terminate at public canonical solutions", () => {
  const publicPaths = new Set(PUBLIC_SOLUTIONS.map(({ href }) => href));
  for (const [source, destination] of Object.entries(LEGACY_MARKETING_REDIRECTS)) {
    assert.notEqual(source, destination);
    assert.ok(publicPaths.has(destination));
    assert.equal(
      LEGACY_MARKETING_REDIRECTS[destination as keyof typeof LEGACY_MARKETING_REDIRECTS],
      undefined
    );
  }
  assert.deepEqual(
    SOLUTION_GROUPS.map(({ id }) => id),
    ["function", "industry", "role"]
  );
});

test("keeps marketing associations separate from operational host identity", () => {
  assert.ok(!("hostname" in PUBLIC_SOLUTIONS[0]));
  assert.ok(!("projectionId" in PUBLIC_SOLUTIONS[0]));
  assert.ok(!("industryRules" in PUBLIC_SOLUTIONS[0]));
});

test("maps only public solution landings to marketing subdomains", () => {
  const publicPaths = new Set(PUBLIC_SOLUTIONS.map(({ href }) => href));
  const hostnames = MARKETING_LANDING_HOSTS.map(({ hostname }) => hostname);

  assert.equal(new Set(hostnames).size, hostnames.length);
  assert.ok(MARKETING_LANDING_HOSTS.every(({ destination }) => publicPaths.has(destination)));
  assert.ok(
    MARKETING_LANDING_HOSTS.every(({ hostname }) => hostname.endsWith(".integratewise.ai"))
  );

  for (const internalHost of ["brandstore", "book-of-records", "orgmemory"]) {
    assert.ok(!hostnames.some((hostname) => hostname.startsWith(`${internalHost}.`)));
  }
});

test("every public solution and legacy redirect destination is buildable", () => {
  const publicPaths = new Set(PUBLIC_SOLUTIONS.map(({ href }) => href));
  const requiredPaths = new Set([...publicPaths, ...Object.values(LEGACY_MARKETING_REDIRECTS)]);

  for (const route of requiredPaths) {
    const page = path.join(marketingRoot, "app", route.slice(1), "page.tsx");
    assert.ok(existsSync(page), `${route} must have a static page at ${page}`);
  }
});

test("static-host redirects match the typed legacy policy", () => {
  const redirectLines = readFileSync(path.join(marketingRoot, "public", "_redirects"), "utf8")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));

  for (const [source, destination] of Object.entries(LEGACY_MARKETING_REDIRECTS)) {
    assert.ok(
      redirectLines.includes(`${source} ${destination} 301`),
      `${source} must permanently redirect to ${destination}`
    );
  }
});

test("Vercel redirects match the typed legacy policy exactly", () => {
  const config = JSON.parse(readFileSync(path.join(marketingRoot, "vercel.json"), "utf8")) as {
    redirects?: Array<{ source: string; destination: string; permanent: boolean }>;
  };
  const redirects = Object.fromEntries(
    (config.redirects ?? []).map(({ source, destination, permanent }) => {
      assert.equal(permanent, true, `${source} must be a permanent redirect`);
      return [source, destination];
    })
  );

  assert.deepEqual(redirects, LEGACY_MARKETING_REDIRECTS);
});

test("Vercel rewrites each public landing subdomain to its solution page", () => {
  const config = JSON.parse(readFileSync(path.join(marketingRoot, "vercel.json"), "utf8")) as {
    rewrites?: Array<{
      source: string;
      destination: string;
      has?: Array<{ type: string; value?: string }>;
    }>;
  };
  const rewrites = new Map(
    (config.rewrites ?? []).map((rewrite) => [
      rewrite.has?.find(({ type }) => type === "host")?.value,
      rewrite,
    ])
  );

  assert.equal(rewrites.size, MARKETING_LANDING_HOSTS.length);
  for (const landing of MARKETING_LANDING_HOSTS) {
    const rewrite = rewrites.get(landing.hostname);
    assert.deepEqual(rewrite, {
      source: "/",
      has: [{ type: "host", value: landing.hostname }],
      destination: landing.destination,
    });
  }
});
