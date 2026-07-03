/**
 * Ambient declarations for legacy/unshipped module specifiers.
 *
 * Two classes live here:
 * 1. Retired externals still imported by migration-pending code
 *    (Supabase/Stripe — DECISION 22 removal in progress). Typed as `any`
 *    so the de-Supabase migration can proceed file-by-file without the
 *    retired SDKs in the dependency tree.
 * 2. Workspace packages referenced by new v0 surfaces but not yet
 *    committed (@integratewise/capability-fabric, domain-shells).
 *
 * Delete each declaration as its importers are migrated or the real
 * package lands.
 */
declare module "@supabase/ssr";
declare module "@supabase/supabase-js";
declare module "stripe";
declare module "@neondatabase/serverless";
declare module "@integratewise/domain-shells";

// Full-body declaration: consumers use CapabilityContext in type position,
// which shorthand ambient modules cannot satisfy (TS2709).
declare module "@integratewise/capability-fabric" {
  export type CapabilityContext = any;
  export const CapabilityProvider: any;
  export const globalRegistry: any;
  export function initCapabilityFabric(...args: any[]): any;
  export function useCapabilities(...args: any[]): any;
  export function useExecuteCapability(...args: any[]): any;
  const _default: any;
  export default _default;
}
