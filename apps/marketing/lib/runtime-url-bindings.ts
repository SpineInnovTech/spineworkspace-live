/**
 * Edge-safe URL bindings — compiled output only (see config/platform-bindings.yaml).
 * Do not read YAML or node:fs here. Set at build/deploy via toDeploymentEnvVars().
 */

import {
    compiledUrlBinding,
    type CompiledUrlBindingKey,
} from "@spineworkspace/config/runtime-url-binding";
import { isVercelPreview } from "./vercel-preview";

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

/** Product marketing apex (not the Spine InnovTech corporate site). */
export const SPINE_WORKSPACE_APEX = binding(
  "SPINE_WORKSPACE_APEX",
  binding("NEXT_PUBLIC_SPINE_WORKSPACE_APEX", "https://spineworkspace.com"),
);

// Corporate (Spine InnovTech) marketing. Env var names keep the SPINE_INNOVLABS_*
// spelling during the rename (Approach A) so deployed environments keep resolving;
// the default fallback URLs below are the correct InnovTech hosts. Renaming the
// env var names is a later coordinated ops change (NAME-03, docs/TRACEABILITY.md).

function isCanonicalLive(): boolean {
  if (typeof process === "undefined" || !process.env) return false;
  const val = process.env.SPINE_INNOVTECH_CANONICAL_LIVE ??
              process.env.SPINE_INNOVLABS_CANONICAL_LIVE ??
              process.env.CANONICAL_REDIRECTS_ENABLED;
  return val === "true" || val === "1" || val === "yes";
}

/** Corporate marketing — resolved public URL (https://spineinnovtech.com when cut over, otherwise pre-cutover host). */
export const SPINE_INNOVLABS_SITE = isCanonicalLive()
  ? binding("SPINE_INNOVLABS_CANONICAL_URL", "https://spineinnovtech.com")
  : binding(
      "SPINE_INNOVLABS_SITE",
      binding("NEXT_PUBLIC_SPINE_INNOVLABS_SITE", "https://spineinnovtech.spineworkspace.com"),
    );

/** Corporate apex after DNS cutover at launch (static target; redirects are Worker-side). */
export const SPINE_INNOVLABS_CANONICAL_URL = binding(
  "SPINE_INNOVLABS_CANONICAL_URL",
  binding("NEXT_PUBLIC_SPINE_INNOVLABS_CANONICAL_URL", "https://spineinnovtech.com"),
);

/** Canonical Spine InnovTech aliases */
export const SPINE_INNOVTECH_SITE = SPINE_INNOVLABS_SITE;
export const SPINE_INNOVTECH_CANONICAL_URL = SPINE_INNOVLABS_CANONICAL_URL;

const WORKSPACE_DOMAIN = binding("SPINE_WORKSPACE_DOMAIN", "spineworkspace.com");

/** Dedicated work host on the workspace domain (e.g. activation, onboarding). */
export function subdomainWorkspaceUrl(subdomain: string): string {
  const label = subdomain.trim().toLowerCase();
  const protocol = binding("SPINE_WORKSPACE_PROTOCOL", "https");
  return `${protocol}://${label}.${WORKSPACE_DOMAIN}`;
}

/** Preview/test sites keep solution navigation on their own rendered pages. */
export function solutionWorkspaceUrl(hostLabel: string, apexPath: string): string {
  if (isVercelPreview()) return `${apexPath}?preview=1`;
  const apex = new URL(SPINE_WORKSPACE_APEX);
  if (apex.hostname === WORKSPACE_DOMAIN) return `${subdomainWorkspaceUrl(hostLabel)}/`;
  const page = new URL(apexPath, apex);
  page.searchParams.set("preview", "1");
  return page.href;
}
