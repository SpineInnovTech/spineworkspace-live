import { publicSitesForEnv } from "./public-sites-config";

const prod = publicSitesForEnv("prod");

/** Parent company marketing (InnovLabs) — current public host. */
export const SPINE_INNOVLABS_SITE = prod.spine_innovlabs.public_url;

/** Target apex after cutover (see config/public-sites.yaml + InnovLabs Worker redirects). */
export const SPINE_INNOVLABS_CANONICAL_URL = prod.spine_innovlabs.canonical_url;

/** Spine Workspace product landing (not the parent company site). */
export const SPINE_WORKSPACE_APEX = prod.spine_workspace.apex;

/** Authenticated workspace shell after sign-in. */
export const SPINE_WORKSPACE_APP = prod.spine_workspace.app;

export const AUTH_ORIGIN = prod.spine_workspace.auth;
