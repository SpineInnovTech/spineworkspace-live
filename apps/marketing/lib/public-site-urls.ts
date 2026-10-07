import { loadPublicSitesConfig } from "./public-sites-config";
import { resolvedPublicSites } from "./resolve-public-site-urls";

const activeEnv = process.env.SPINE_PUBLIC_SITES_ENV ?? "prod";
const resolved = resolvedPublicSites(loadPublicSitesConfig(), activeEnv);

/** Parent company marketing (InnovLabs) — resolved from url_rules (public vs canonical). */
export const SPINE_INNOVLABS_SITE = resolved.resolved.spine_innovlabs_site;

/** Target apex after cutover (static; Worker redirects when CANONICAL_REDIRECTS_ENABLED). */
export const SPINE_INNOVLABS_CANONICAL_URL = resolved.spine_innovlabs.canonical_url;

/** Spine Workspace product landing (not the parent company site). */
export const SPINE_WORKSPACE_APEX = resolved.resolved.spine_workspace_apex;

/** Authenticated workspace shell after sign-in. */
export const SPINE_WORKSPACE_APP = resolved.resolved.spine_workspace_app;

export const AUTH_ORIGIN = resolved.resolved.spine_workspace_auth;
