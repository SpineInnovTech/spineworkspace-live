/**
 * S11 Dispatch Guard — routes approved handoff packages to either:
 * - S11 native execution (Customer Zero ONLY)
 * - Handoff Layer (all external tenants)
 *
 * Per design §5 and Requirement 8: a single guard at S8 → S11 entry.
 * Default for any unknown/missing tenant_class is "external" — fail-safe deny on S11.
 *
 * DECISION 22: This guard ensures external tenants NEVER enter S11.
 */

import type { HandoffPackage } from "@integratewise/types";
import { getTenantClass, type TenantClass } from "./handoff/tenant-class.js";

export interface DispatchEnv {
  D1: D1Database;
  CACHE?: KVNamespace;
}

export interface DispatchResult {
  path: "s11_native" | "handoff_layer";
  tenant_class: TenantClass;
  package_id: string;
  tenant_id: string;
}

/**
 * Route an approved handoff package to execution or handoff layer.
 *
 * @param pkg - The approved HandoffPackage
 * @param env - Worker environment with D1 + optional KV cache
 * @returns DispatchResult indicating the routing decision
 */
export async function dispatch(pkg: HandoffPackage, env: DispatchEnv): Promise<DispatchResult> {
  const tenantClass = await getTenantClass(env.D1, env.CACHE, pkg.tenant_id);

  // Structured log for every dispatch decision
  console.log(
    JSON.stringify({
      event: "s11_dispatch",
      package_id: pkg.package_id,
      tenant_id: pkg.tenant_id,
      tenant_class: tenantClass,
      decision: tenantClass === "customer_zero" ? "s11_native" : "handoff_layer",
      timestamp: new Date().toISOString(),
    })
  );

  if (tenantClass === "customer_zero") {
    // S11 native execution path (Customer Zero only)
    return {
      path: "s11_native",
      tenant_class: tenantClass,
      package_id: pkg.package_id,
      tenant_id: pkg.tenant_id,
    };
  }

  // Hard-coded: every non-CZ tenant goes to handoff layer
  return {
    path: "handoff_layer",
    tenant_class: tenantClass,
    package_id: pkg.package_id,
    tenant_id: pkg.tenant_id,
  };
}
