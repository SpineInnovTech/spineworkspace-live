/** Save a work role within the caller's verified, active membership. */
import { NextRequest, NextResponse } from "next/server";
import { workProfileHomePath, workRoleOption, workRoleForEntryDomain, resolveRequestedDomain } from "@spineworkspace/workbench-config";
import { bearerFromRequestHeaders } from "@/lib/session";
import { configuredGatewayOrigin, resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import { readWorkspaceIdentity } from "@/lib/server/workspace-identity";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });
export async function GET(request: NextRequest) {
  let identity = await readWorkspaceIdentity(request.headers);
  if (!identity.user) return json({ error: identity.status === 401 ? "authentication_required" : "workspace_unavailable" }, identity.status);
  let user = identity.user;
  if (!user.tenantId && !user.needsTenantSelection) {
    const bearer = bearerFromRequestHeaders(request.headers);
    const origin = configuredGatewayOrigin();
    if (bearer && origin) {
      const provisioned = await (await resolveGatewayFetcher())(`${origin}/api/v1/onboarding/workspace`, {
        method: "POST", headers: { authorization: bearer, "content-type": "application/json" },
        body: "{}", cache: "no-store", signal: AbortSignal.timeout(12000),
      }).catch(() => null);
      if (provisioned?.ok) {
        identity = await readWorkspaceIdentity(request.headers);
        if (identity.user) user = identity.user;
      }
    }
  }
  if (!user.tenantId || user.needsTenantSelection) return json({ error: user.needsTenantSelection ? "tenant_selection_required" : "membership_required" }, 409);
  return json({ workProfile: user.workProfile, availableWorkRoles: user.availableWorkRoles, tenantName: user.tenantName });
}
export async function POST(request: NextRequest) {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) return json({ error: "authentication_required" }, 401);
  const origin = configuredGatewayOrigin();
  if (!origin) return json({ error: "workspace_unavailable" }, 503);
  let body: unknown;
  try { body = await request.json(); } catch { return json({ error: "work_role_invalid" }, 400); }
  if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).some((key) => !["role", "industry", "organization", "entryDomain"].includes(key))) return json({ error: "work_role_fields_invalid" }, 400);
  const input = body as { role?: unknown; entryDomain?: unknown };
  let selectedRole = input.role;
  if (Object.hasOwn(input, "entryDomain")) {
    if (Object.keys(body).some((key) => key !== "entryDomain") || typeof input.entryDomain !== "string") return json({ error: "work_role_fields_invalid" }, 400);
    const identity = await readWorkspaceIdentity(request.headers);
    if (!identity.user) return json({ error: "workspace_unavailable" }, identity.status);
    if (!identity.user.tenantId || identity.user.needsTenantSelection) return json({ error: "membership_required" }, 409);
    // The host/domain is a navigation hint. Only Gateway-permitted options can
    // supply a presentation default; membership privileges are never posted.
    const host = resolveRequestedDomain({ host: request.nextUrl.hostname });
    const domain = host.known && host.domainClass === "work" && !host.internalOnly ? host.domain : input.entryDomain;
    selectedRole = domain ? workRoleForEntryDomain(domain, identity.user.availableWorkRoles) : null;
    if (!selectedRole) return json({ error: "domain_access_denied" }, 403);
    body = { role: selectedRole };
  }
  const option = workRoleOption(selectedRole);
  if (!option) return json({ error: "work_role_invalid" }, 400);
  try {
    const response = await (await resolveGatewayFetcher())(`${origin}/api/v1/auth/update`, {
      method: "PATCH", headers: { authorization: bearer, "content-type": "application/json" },
      body: JSON.stringify({ work_profile: body }), cache: "no-store", signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      const error = await response.json().catch(() => null) as { error?: string } | null;
      return json({ error: error?.error || "work_profile_not_saved" }, response.status);
    }
    const confirmed = await readWorkspaceIdentity(request.headers);
    const user = confirmed.user;
    const context = body as { industry?: unknown; organization?: unknown };
    if (!user?.tenantId || user.needsTenantSelection || user.workProfile?.role !== option.role || !user.accessibleDomains.includes(option.projectionId) ||
        (typeof context.industry === "string" && user.workProfile.industry !== context.industry.trim()) ||
        (typeof context.organization === "string" && user.workProfile.organization !== context.organization.trim())) return json({ error: "work_profile_not_saved" }, confirmed.status === 401 || confirmed.status === 403 ? confirmed.status : 503);
    return json({ tenantId: user.tenantId, workProfile: user.workProfile, next: workProfileHomePath(user.workProfile) });
  } catch { return json({ error: "workspace_unavailable" }, 503); }
}
