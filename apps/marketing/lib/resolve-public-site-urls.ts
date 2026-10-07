import { findPlatformConfigRoot } from "@spineworkspace/config/platform-config";
import { resolvePublicSiteUrls } from "@spineworkspace/config/public-sites-bridge";
import {
  resolveFlags,
  resolveUrlRule as resolveUrlRuleCore,
} from "@spineworkspace/config/resolve-url-rules";

import type { PublicSitesConfig, PublicSitesEnvironment } from "./public-sites-config";

export { resolveFlags };

export function resolveUrlRule(
  ruleName: string,
  config: PublicSitesConfig,
  activeEnv: string,
  flags: Record<string, boolean>,
): string {
  return resolveUrlRuleCore(
    ruleName,
    config.url_rules,
    config,
    activeEnv,
    flags,
    "public-sites.yaml url_rules",
    new Set(Object.keys(config.flags ?? {})),
  );
}

export function resolvedPublicSites(
  config: PublicSitesConfig,
  activeEnv: string = process.env.SPINE_PUBLIC_SITES_ENV ?? "prod",
): PublicSitesEnvironment & {
  resolved: {
    spine_innovlabs_site: string;
    spine_workspace_apex: string;
    spine_workspace_app: string;
    spine_workspace_auth: string;
  };
} {
  const base = config.environments[activeEnv];
  if (!base) {
    throw new Error(`public-sites.yaml: unknown environment "${activeEnv}"`);
  }

  const root = findPlatformConfigRoot();
  const bindings = resolvePublicSiteUrls(root, activeEnv, process.env);

  return {
    ...base,
    resolved: {
      spine_innovlabs_site: bindings.spine_innovlabs_site,
      spine_workspace_apex: bindings.spine_workspace_apex,
      spine_workspace_app: bindings.spine_workspace_app,
      spine_workspace_auth: bindings.spine_workspace_auth,
    },
  };
}
