import { compiledUrlBinding } from "@spineworkspace/config/runtime-url-binding";

/**
 * The other customer applications Spine Fabric links to. Binding keys and fallbacks match the other apps
 * (`apps/agentic-home/src/lib/app-origins.ts`, `apps/platform/lib/runtime-url-bindings.ts`).
 */
const WORKSPACE_DOMAIN = compiledUrlBinding("SPINE_WORKSPACE_DOMAIN", "spineworkspace.com");

export const WORKBENCH_ORIGIN = compiledUrlBinding(
  "WEB_APP_URL",
  compiledUrlBinding("NEXT_PUBLIC_WEB_URL", `https://app.${WORKSPACE_DOMAIN}`),
);

export const PLATFORM_ORIGIN = compiledUrlBinding(
  "PLATFORM_ORIGIN",
  compiledUrlBinding(
    "NEXT_PUBLIC_PLATFORM_URL",
    compiledUrlBinding("NEXT_PUBLIC_PLATFORM_ORIGIN", `https://platform.${WORKSPACE_DOMAIN}`),
  ),
);

/**
 * Agentic Home's host (ADR-2026-11-26-05). No binding key of its own exists yet; one is added with its deployment
 * (Pure Platform plan step 12). Until then it follows the governed workspace domain.
 */
export const AGENTIC_HOME_ORIGIN = `https://ai.${WORKSPACE_DOMAIN}`;

const join = (origin: string, path: `/${string}`) => `${origin.replace(/\/+$/, "")}${path}`;

/** A Human Workbench page (One Auth sign-in is presented there until the Gateway serves it, ADR-2026-12-04-01). */
export const workbenchHref = (path: `/${string}`) => join(WORKBENCH_ORIGIN, path);
/** A Platform Console page. */
export const platformHref = (path: `/${string}`) => join(PLATFORM_ORIGIN, path);
/** An Agentic Home page. */
export const agenticHomeHref = (path: `/${string}`) => join(AGENTIC_HOME_ORIGIN, path);
