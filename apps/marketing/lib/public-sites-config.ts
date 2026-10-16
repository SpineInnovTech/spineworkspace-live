import { findPlatformConfigRoot } from "@spineworkspace/config/platform-config";
import {
    loadPublicSitesDocument,
    type PublicSitesDocument,
} from "@spineworkspace/config/public-sites-bridge";

export type {
    FlagSpec,
    UrlRuleCondition, UrlRulesMap, UrlRuleStep
} from "@spineworkspace/config/resolve-url-rules";

export type PublicSitesEnvironment = PublicSitesDocument["environments"][string];

export type PublicSitesConfig = PublicSitesDocument & {
  navigation?: {
    innovtech_product_cta?: string;
    workspace_footer_parent?: string;
  };
};

let cached: PublicSitesConfig | null = null;

export function loadPublicSitesConfig(): PublicSitesConfig {
  if (cached) return cached;
  const root = findPlatformConfigRoot();
  cached = loadPublicSitesDocument(root) as PublicSitesConfig;
  return cached;
}

export function publicSitesForEnv(
  env: string = process.env.SPINE_PUBLIC_SITES_ENV ?? "prod"
): PublicSitesEnvironment {
  const config = loadPublicSitesConfig();
  const slice = config.environments[env];
  if (!slice) {
    throw new Error(`public-sites.yaml: unknown environment "${env}"`);
  }
  return slice;
}
