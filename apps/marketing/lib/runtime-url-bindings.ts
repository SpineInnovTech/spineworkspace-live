/**
 * Edge-safe URL bindings — compiled output only (see config/platform-bindings.yaml).
 * Do not read YAML or node:fs here. Set at build/deploy via toDeploymentEnvVars().
 */

import {
  compiledUrlBinding,
  type CompiledUrlBindingKey,
} from "@spineworkspace/config/runtime-url-binding";

function binding(name: CompiledUrlBindingKey, fallback: string): string {
  return compiledUrlBinding(name, fallback);
}

/** One Access / auth host (https://auth…). */
export const AUTH_ORIGIN = binding(
  "AUTH_ORIGIN",
  binding("NEXT_PUBLIC_AUTH_ORIGIN", "https://auth.spineworkspace.com"),
);

/** Authenticated workspace shell (https://app…). */
export const SPINE_WORKSPACE_APP = binding(
  "WEB_APP_URL",
  binding("NEXT_PUBLIC_WEB_URL", "https://app.spineworkspace.com"),
);

/** Product marketing apex (not InnovLabs parent site). */
export const SPINE_WORKSPACE_APEX = binding(
  "SPINE_WORKSPACE_APEX",
  binding("NEXT_PUBLIC_SPINE_WORKSPACE_APEX", "https://spineworkspace.com"),
);

/** Parent company marketing — resolved public URL (pre-cutover host by default). */
export const SPINE_INNOVLABS_SITE = binding(
  "SPINE_INNOVLABS_SITE",
  binding("NEXT_PUBLIC_SPINE_INNOVLABS_SITE", "https://spineinnovlabs.spineworkspace.com"),
);

/** InnovLabs apex after DNS cutover (static target; redirects are Worker-side). */
export const SPINE_INNOVLABS_CANONICAL_URL = binding(
  "SPINE_INNOVLABS_CANONICAL_URL",
  binding("NEXT_PUBLIC_SPINE_INNOVLABS_CANONICAL_URL", "https://spineinnovlabs.com"),
);

const WORKSPACE_DOMAIN = binding("SPINE_WORKSPACE_DOMAIN", "spineworkspace.com");

/** Dedicated work host on the workspace domain (e.g. activation, onboarding). */
export function subdomainWorkspaceUrl(subdomain: string): string {
  const label = subdomain.trim().toLowerCase();
  const protocol = binding("SPINE_WORKSPACE_PROTOCOL", "https");
  return `${protocol}://${label}.${WORKSPACE_DOMAIN}`;
}
