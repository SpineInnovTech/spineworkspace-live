import { compiledUrlBinding } from "@spineworkspace/config/runtime-url-binding";

/**
 * Other applications Monitor links to. Monitor serves only its own read-only
 * screens, so a link to Platform must carry Platform's configured origin; an
 * app-relative path would resolve against Monitor and 404. The binding keys and
 * fallbacks match `apps/platform/lib/runtime-url-bindings.ts`.
 */
const WORKSPACE_DOMAIN = compiledUrlBinding("SPINE_WORKSPACE_DOMAIN", "spineworkspace.com");

export const PLATFORM_ORIGIN = compiledUrlBinding(
  "PLATFORM_ORIGIN",
  compiledUrlBinding(
    "NEXT_PUBLIC_PLATFORM_URL",
    compiledUrlBinding("NEXT_PUBLIC_PLATFORM_ORIGIN", `https://platform.${WORKSPACE_DOMAIN}`),
  ),
);

/** A Platform Console page, for example `platformHref("/billing")`. */
export function platformHref(path: `/${string}`): string {
  return `${PLATFORM_ORIGIN.replace(/\/+$/, "")}${path}`;
}
