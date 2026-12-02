/**
 * Where to send a person immediately after session exchange.
 * Verified membership and saved work profile → workspace; a new identity starts its workspace through
 * the existing Gateway provisioner. No marketing hint supplies a tenant.
 */

import { safeReturnTo as contractSafeReturnTo } from "@spineworkspace/contracts";
import { onboardingHandoffPath } from "@/lib/auth/handoff-destinations";
import { platformHandoffPath } from "@/lib/auth/platform-handoff";
import { workspaceEntryPath } from "@/lib/auth/session-identity";
import { configuredGatewayOrigin, resolveGatewayFetcher } from "@/lib/server/gateway-transport";

export interface TenantChoice { id: string; name: string }

export class WorkspaceEntryError extends Error {
  constructor(public readonly code: string, public readonly status: number, public readonly tenants?: TenantChoice[]) {
    super(code);
    this.name = "WorkspaceEntryError";
  }
}

interface GatewayIdentity {
  user?: { id?: string };
  tenant_id?: string | null;
  profile?: { tenant_id?: string | null };
  tenant?: { id?: string } | null;
  needsTenantSelection?: boolean;
  tenants?: TenantChoice[];
  needs_work_profile?: boolean;
  work_profile?: { role?: string; projectionId?: string } | null;
}

function tenantFromIdentity(identity: GatewayIdentity): string | null {
  const value = identity.tenant_id ?? identity.profile?.tenant_id ?? identity.tenant?.id;
  return typeof value === "string" && value.trim() ? value : null;
}

export function safeReturnTo(value: string | undefined | null): string {
  return contractSafeReturnTo(value, "/workspace");
}

export interface PostAuthDestinationResult {
  returnTo: string;
  needsWorkProfile: boolean;
  tenantId: string | null;
  workProfile: { role?: string; projectionId?: string; [key: string]: unknown } | null;
}

export async function resolvePostAuthDestination(
  bearer: string,
  requested?: string | null,
  requestedTenantId?: string,
  options: { allowProvisioning?: boolean } = {}
): Promise<PostAuthDestinationResult> {
  const platformEntry = platformHandoffPath(requested);
  const next = platformEntry ?? onboardingHandoffPath(requested) ?? workspaceEntryPath(safeReturnTo(requested));
  const destination = (identity: GatewayIdentity) => platformEntry ?? (identity.needs_work_profile || !identity.work_profile
    ? `/onboarding/welcome?next=${encodeURIComponent(next)}` : next);
  try {
    const origin = configuredGatewayOrigin();
    if (!origin) throw new WorkspaceEntryError("workspace_unavailable", 503);
    const fetcher = await resolveGatewayFetcher(undefined, { tenantSelection: false });
    const readIdentity = async (): Promise<GatewayIdentity> => {
      const response = await fetcher(`${origin}/api/v1/auth/me`, {
        headers: { Authorization: bearer, ...(requestedTenantId ? { "x-tenant-id": requestedTenantId } : {}) },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      if (response.status === 401 || response.status === 403) {
        throw new WorkspaceEntryError("workspace_identity_rejected", response.status);
      }
      if (!response.ok) throw new WorkspaceEntryError("workspace_unavailable", 503);
      const identity = await response.json() as GatewayIdentity;
      if (!identity || typeof identity.user?.id !== "string" || !identity.user.id.trim()) {
        throw new WorkspaceEntryError("workspace_identity_unresolved", 503);
      }
      if (identity.needsTenantSelection) {
        const tenants = Array.isArray(identity.tenants) ? identity.tenants.filter((tenant) =>
          tenant && typeof tenant.id === "string" && tenant.id.trim() && typeof tenant.name === "string"
        ).map(({ id, name }) => ({ id, name })) : [];
        throw new WorkspaceEntryError("tenant_selection_required", 409, tenants);
      }
      return identity;
    };
    const identity = await readIdentity();
    if (tenantFromIdentity(identity)) {
      return {
        returnTo: destination(identity),
        needsWorkProfile: Boolean(identity.needs_work_profile || !identity.work_profile),
        tenantId: tenantFromIdentity(identity),
        workProfile: identity.work_profile ?? null,
      };
    }

    // Background renewal only preserves an existing membership. It must never
    // create a replacement organization after access is removed.
    if (options.allowProvisioning === false) {
      throw new WorkspaceEntryError("workspace_membership_required", 403);
    }

    // Identity was verified but has no membership. Gateway owns the creation
    // decision, IDs, and idempotency; neither the browser nor this BFF supplies
    // a tenant, role, or domain entitlement.
    const response = await fetcher(`${origin}/api/v1/onboarding/workspace`, {
      method: "POST",
      headers: { Authorization: bearer, "Content-Type": "application/json" },
      body: "{}",
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) {
      const status = [401, 403, 409].includes(response.status) ? response.status : 503;
      throw new WorkspaceEntryError("workspace_not_started", status);
    }
    const provisioned = await response.json() as { tenant_id?: string };
    if (typeof provisioned?.tenant_id !== "string" || !provisioned.tenant_id.trim()) {
      throw new WorkspaceEntryError("workspace_membership_unresolved", 409);
    }
    const confirmed = await readIdentity();
    if (confirmed.user?.id !== identity.user?.id || tenantFromIdentity(confirmed) !== provisioned.tenant_id) {
      throw new WorkspaceEntryError("workspace_membership_unresolved", 409);
    }
    // Canvas remains authoritative for the requested projection. Tool setup
    // and discovery do not become prerequisites for an authorized workspace.
    return {
      returnTo: destination(confirmed),
      needsWorkProfile: Boolean(confirmed.needs_work_profile || !confirmed.work_profile),
      tenantId: tenantFromIdentity(confirmed),
      workProfile: confirmed.work_profile ?? null,
    };
  } catch (error) {
    if (error instanceof WorkspaceEntryError) throw error;
    throw new WorkspaceEntryError("workspace_unavailable", 503);
  }
}

export async function resolvePostAuthReturnTo(
  bearer: string,
  requested?: string | null
): Promise<string> {
  const result = await resolvePostAuthDestination(bearer, requested);
  return result.returnTo;
}
