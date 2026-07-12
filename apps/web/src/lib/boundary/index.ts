/**
 * Boundary public API for apps/web.
 *
 * Selects only the high-value Platform boundary surface from the
 * repo-local boundary layer and adapts it for Next.js/App Router.
 */

export type { PlatformClient, RouterAdapter, ConfigAdapter, TransportAdapter, TenantAdapter, AuthAdapter } from "../platform/types";

export { platformRouter, type CapabilityRoute, type ResolvedRoute } from "../platform/router";
export { configManager } from "../platform/config-manager";
export { authAdapter } from "../platform/adapters/auth-adapter";
export { tenantAdapter } from "../platform/tenant-adapter";

export { httpRequest, apiStream as streamRequest } from "../platform/transport/http-transport";
