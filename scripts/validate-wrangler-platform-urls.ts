/**
 * Ensures gateway Wrangler custom domains match platform-bindings.yaml for test/prod.
 * Wrangler remains a generated/deploy artifact; this gate catches host drift before release.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { resolvePlatformConfiguration } from "@spineworkspace/config/platform-config";

const ROOT = process.cwd();
const GATEWAY_WRANGLER = join(ROOT, "services/gateway/wrangler.toml");

type WranglerEnvCheck = {
  id: string;
  spineEnv: string;
  deployment: string;
  wranglerEnv: string;
};

const CHECKS: WranglerEnvCheck[] = [
  { id: "gateway-test-hosts", spineEnv: "test", deployment: "cloudflare-test", wranglerEnv: "test" },
  { id: "gateway-prod-hosts", spineEnv: "prod", deployment: "cloudflare-prod", wranglerEnv: "prod" },
];

function hostFromUrl(url: string): string {
  return new URL(url).hostname;
}

function routeHostsForWranglerEnv(wranglerSource: string, wranglerEnv: string): Set<string> {
  const marker = new RegExp(`^\\[env\\.${wranglerEnv}\\]\\s*$`, "m");
  const match = marker.exec(wranglerSource);
  if (!match || match.index === undefined) return new Set();

  const section = wranglerSource.slice(match.index);
  const routesBlock = section.match(/routes\s*=\s*\[([\s\S]*?)\]/);
  if (!routesBlock) return new Set();

  const hosts = new Set<string>();
  for (const match of routesBlock[1].matchAll(/pattern\s*=\s*"([^"]+)"/g)) {
    hosts.add(match[1]);
  }
  return hosts;
}

function main(): void {
  const wranglerSource = readFileSync(GATEWAY_WRANGLER, "utf8");
  let failed = 0;

  for (const check of CHECKS) {
    const resolved = resolvePlatformConfiguration({
      spineEnv: check.spineEnv,
      deployment: check.deployment,
      configRoot: ROOT,
    });
    const bindings = resolved.effective.bindings as { resolved: Record<string, string> };
    const gatewayHost = hostFromUrl(bindings.resolved.gateway_url);
    const authHost = hostFromUrl(bindings.resolved.auth_url);
    const routeHosts = routeHostsForWranglerEnv(wranglerSource, check.wranglerEnv);

    const missing: string[] = [];
    if (!routeHosts.has(gatewayHost)) missing.push(`gateway ${gatewayHost}`);
    if (!routeHosts.has(authHost)) missing.push(`auth ${authHost}`);

    if (missing.length > 0) {
      console.error(
        `FAIL ${check.id}: [env.${check.wranglerEnv}] routes missing ${missing.join(", ")} (have: ${[...routeHosts].join(", ")})`
      );
      failed += 1;
    } else {
      console.log(`OK ${check.id}: ${gatewayHost}, ${authHost}`);
    }
  }

  if (failed > 0) {
    process.exit(1);
  }
  console.log("validate-wrangler-platform-urls — OK");
}

main();
