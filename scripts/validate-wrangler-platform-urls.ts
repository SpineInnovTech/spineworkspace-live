/**
 * Ensures gateway Wrangler custom domains match platform-bindings.yaml for test/prod.
 * Wrangler env name is taken from deployment overlay `deployment.wranglerEnv` (not hard-coded).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { resolvePlatformConfiguration } from "@spineworkspace/config/platform-config";

const ROOT = process.cwd();
const GATEWAY_WRANGLER = join(ROOT, "services/gateway/wrangler.toml");

type DeploymentCheck = {
  id: string;
  spineEnv: string;
  deployment: string;
};

const DEPLOYMENT_CHECKS: DeploymentCheck[] = [
  { id: "gateway-test-hosts", spineEnv: "test", deployment: "cloudflare-test" },
  { id: "gateway-prod-hosts", spineEnv: "prod", deployment: "cloudflare-prod" },
];

function hostFromUrl(url: string): string {
  return new URL(url).hostname;
}

function wranglerEnvSectionExists(wranglerSource: string, wranglerEnv: string): boolean {
  const marker = new RegExp(`^\\[env\\.${wranglerEnv}\\]\\s*$`, "m");
  return marker.test(wranglerSource);
}

function routeHostsForWranglerEnv(wranglerSource: string, wranglerEnv: string): Set<string> {
  const marker = new RegExp(`^\\[env\\.${wranglerEnv}\\]\\s*$`, "m");
  const match = marker.exec(wranglerSource);
  if (!match || match.index === undefined) return new Set();

  const section = wranglerSource.slice(match.index);
  const routesBlock = section.match(/routes\s*=\s*\[([\s\S]*?)\]/);
  if (!routesBlock) return new Set();

  const hosts = new Set<string>();
  for (const routeMatch of routesBlock[1].matchAll(/pattern\s*=\s*"([^"]+)"/g)) {
    hosts.add(routeMatch[1]);
  }
  return hosts;
}

function wranglerEnvFromResolved(resolved: ReturnType<typeof resolvePlatformConfiguration>): string {
  const deployment = resolved.effective.deployment;
  if (!deployment || typeof deployment !== "object" || Array.isArray(deployment)) {
    throw new Error("resolved effective config missing deployment object");
  }
  const wranglerEnv = (deployment as { wranglerEnv?: unknown }).wranglerEnv;
  if (typeof wranglerEnv !== "string" || wranglerEnv.length === 0) {
    throw new Error("deployment overlay missing deployment.wranglerEnv");
  }
  return wranglerEnv;
}

function main(): void {
  const wranglerSource = readFileSync(GATEWAY_WRANGLER, "utf8");
  let failed = 0;

  for (const check of DEPLOYMENT_CHECKS) {
    const resolved = resolvePlatformConfiguration({
      spineEnv: check.spineEnv,
      deployment: check.deployment,
      configRoot: ROOT,
    });
    const wranglerEnv = wranglerEnvFromResolved(resolved);

    if (!wranglerEnvSectionExists(wranglerSource, wranglerEnv)) {
      console.error(
        `FAIL ${check.id}: deployment ${check.deployment} declares wranglerEnv=${wranglerEnv} but services/gateway/wrangler.toml has no [env.${wranglerEnv}]`,
      );
      failed += 1;
      continue;
    }

    const bindings = resolved.effective.bindings as { resolved: Record<string, string> };
    const gatewayHost = hostFromUrl(bindings.resolved.gateway_url);
    const authHost = hostFromUrl(bindings.resolved.auth_url);
    const routeHosts = routeHostsForWranglerEnv(wranglerSource, wranglerEnv);

    const missing: string[] = [];
    if (!routeHosts.has(gatewayHost)) missing.push(`gateway ${gatewayHost}`);
    if (!routeHosts.has(authHost)) missing.push(`auth ${authHost}`);

    if (missing.length > 0) {
      console.error(
        `FAIL ${check.id}: [env.${wranglerEnv}] routes missing ${missing.join(", ")} (have: ${[...routeHosts].join(", ")})`,
      );
      failed += 1;
    } else {
      console.log(`OK ${check.id}: [env.${wranglerEnv}] ${gatewayHost}, ${authHost}`);
    }
  }

  if (failed > 0) {
    process.exit(1);
  }
  console.log("validate-wrangler-platform-urls — OK");
}

main();
