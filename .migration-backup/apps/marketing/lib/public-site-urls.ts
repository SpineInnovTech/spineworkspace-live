/**
 * Re-exports compiled URL bindings for pages/components.
 * Server tests that assert YAML SSOT use public-sites-config + resolve-public-site-urls directly.
 */
export {
  AUTH_ORIGIN,
  SPINE_INNOVLABS_CANONICAL_URL,
  SPINE_INNOVLABS_SITE,
  SPINE_INNOVTECH_CANONICAL_URL,
  SPINE_INNOVTECH_SITE,
  SPINE_WORKSPACE_APEX,
  SPINE_WORKSPACE_APP,
} from "./runtime-url-bindings";
