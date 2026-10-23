import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import config from "../apps/web/next.config.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const inventory = JSON.parse(read("docs/evidence/2026-10-23/apps-route-inventory.json"));

test("every app has an explicit product, compatibility, native, public or service owner", () => {
  assert.equal(inventory.length, 14);
  for (const app of inventory) {
    assert.ok(app.role, app.app);
    for (const route of app.routes) assert.ok(route.status && route.authorization, route.source);
  }
});
test("all nine product areas share one protected route group", () => {
  for (const area of ["home", "recents", "personal", "communications", "work", "twin", "platform", "admin", "profile"]) {
    assert.ok(existsSync(join(root, `apps/web/app/(workspace)/${area}/page.tsx`)), area);
  }
  assert.match(read("apps/web/app/(workspace)/layout.tsx"), /readWorkspaceIdentity/);
  assert.match(read("apps/web/app/(workspace)/admin/layout.tsx"), /membershipRole/);
  assert.match(read("apps/web/app/(workspace)/platform/console/layout.tsx"), /readEstateAccess/);
});
test("legacy browser apps have compatibility pages rather than a second active frontend", () => {
  for (const app of inventory.filter((app) => app.role.includes("compatibility"))) {
    for (const route of app.routes.filter((route) => route.source.endsWith("/page.tsx"))) {
      const source = read(route.source);
      assert.match(source, /compatibilityDestination/, route.source);
      assert.doesNotMatch(source, /fixtures|mock_jwt_token|<AppShell|<Sidebar/, route.source);
    }
  }
});
test("canonical URLs have no reverse redirects into the legacy namespace", async () => {
  const redirects = await config.redirects();
  for (const rule of redirects) {
    assert.ok(!["/home", "/work", "/work/:path*", "/personal/:path*", "/communications/:path*"].includes(rule.source), rule.source);
  }
});
test("renderer bindings and console integrations do not guess components or expose platform keys", () => {
  assert.doesNotMatch(read("apps/web/components/domain-views/domain-view-ssot-loaders.generated.tsx"), /pickViewExport|Object\.values/);
  const client = read("apps/web/app/(workspace)/platform/console/_lib/estate-api.ts");
  assert.doesNotMatch(client, /NEXT_PUBLIC_PLATFORM_API_KEY|localStorage|sessionStorage|localhost:/);
  assert.match(read("apps/one-access/src/app/api/v1/auth/route.ts"), /status: 410/);
  assert.match(read("apps/mcp-servers/src/index.ts"), /handleMCPRequest/);
});
