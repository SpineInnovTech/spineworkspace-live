import { readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";

export type PublicSitesEnvironment = {
  spine_innovlabs: {
    public_url: string;
    canonical_url: string;
    legacy_redirect_hosts?: string[];
  };
  spine_workspace: {
    apex: string;
    app: string;
    auth: string;
    domain_root: string;
  };
};

export type UrlRuleCondition = {
  env?: string | string[];
  innovlabs_canonical_live?: boolean;
};

export type UrlRuleStep =
  | { if: UrlRuleCondition; then?: string; then_ref?: string }
  | { else?: string; else_ref?: string };

export type UrlRulesMap = Record<string, UrlRuleStep[]>;

export type FlagSpec = {
  default?: boolean;
  from_env?: Record<string, string[]>;
};

export type PublicSitesConfig = {
  version: number;
  flags?: Record<string, FlagSpec>;
  environments: Record<string, PublicSitesEnvironment>;
  url_rules?: UrlRulesMap;
  navigation?: {
    innovlabs_product_cta?: string;
    workspace_footer_parent?: string;
  };
};

const CONFIG_RELATIVE = path.join("config", "public-sites.yaml");

function resolveConfigPath(): string {
  const fromApp = path.resolve(process.cwd(), "..", "..", CONFIG_RELATIVE);
  const fromRepoRoot = path.resolve(process.cwd(), CONFIG_RELATIVE);
  for (const candidate of [fromApp, fromRepoRoot]) {
    try {
      readFileSync(candidate, "utf8");
      return candidate;
    } catch {
      // try next
    }
  }
  throw new Error(`Missing ${CONFIG_RELATIVE} (expected at repo root)`);
}

let cached: PublicSitesConfig | null = null;

export function loadPublicSitesConfig(): PublicSitesConfig {
  if (cached) return cached;
  const raw = readFileSync(resolveConfigPath(), "utf8");
  cached = parse(raw) as PublicSitesConfig;
  return cached;
}

export function publicSitesForEnv(env: string = process.env.SPINE_PUBLIC_SITES_ENV ?? "prod"): PublicSitesEnvironment {
  const config = loadPublicSitesConfig();
  const slice = config.environments[env];
  if (!slice) {
    throw new Error(`public-sites.yaml: unknown environment "${env}"`);
  }
  return slice;
}
