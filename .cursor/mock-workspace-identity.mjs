/** Local browser fixtures only. Never installed in a Worker or used as live auth proof. */
import { WORK_ROLE_OPTIONS, accountSuccessResponsibility } from "../packages/workbench-config/src/work-profile.ts";

const ALL_DOMAINS = [...new Set(WORK_ROLE_OPTIONS.map((option) => option.projectionId))];
const fixtureSessions = new Map();

export function fixtureIdentity(authorization, governedToken = null) {
  const token = typeof authorization === "string" ? authorization.replace(/^Bearer /, "") : "";
  if (!token || token === "denied-token" || token.startsWith("fixture-expired-")) return null;
  // Platform Console forwards a verified One Auth JWT; map it to the Customer Zero admin fixture locally.
  if (process.env.MOCK_GATEWAY_CONSOLE_JWT !== "0" && token.split(".").length === 3) {
    return fixtureIdentity("Bearer customer-zero-local", governedToken);
  }
  const governed = Boolean(governedToken && token === governedToken);
  if (!governed && token !== "customer-zero-local" && !/^fixture-(ready|new|restricted|missing|multi)-[a-z0-9-]+$/.test(token)) return null;
  if (!fixtureSessions.has(token)) {
    const restricted = token.startsWith("fixture-restricted-");
    const missing = token.startsWith("fixture-missing-");
    const tenant = governed ? "tenant-a" : "tenant-demo";
    fixtureSessions.set(token, {
      tenant_id: missing ? null : tenant,
      workspace_id: missing ? null : governed ? "wsp_tenant-a" : `workspace-${tenant}`,
      tenant: missing ? null : { id: tenant, name: "Browser fixture organization" },
      user: {
        id: governed ? "act_rep" : "principal-demo",
        email: governed ? "rep@test.local" : "demo@test.local",
        name: "Browser fixture user",
        role: governed ? "Manager" : restricted ? "member" : "admin",
      },
      work_profile: token.startsWith("fixture-new-") ? null : { role: restricted ? "sales-rep" : "cs-manager", industry: "saas" },
      allowed_domains: restricted ? ["sales", "personal"] : ALL_DOMAINS,
      available_work_roles: WORK_ROLE_OPTIONS.filter(option => !restricted || option.projectionId === "sales"),
      needsTenantSelection: token.startsWith("fixture-multi-"),
    });
  }
  return fixtureSessions.get(token);
}

export function updateFixtureProfile(identity, payload) {
  if (!identity) return { status: 401, body: { error: "authentication_required" } };
  if (!identity.tenant_id || identity.needsTenantSelection) return { status: 409, body: { error: "membership_required" } };
  if (!payload || typeof payload !== "object" || Array.isArray(payload) || Object.keys(payload).some(key => key !== "work_profile")) {
    return { status: 400, body: { error: "work_profile_invalid" } };
  }
  const profile = payload.work_profile;
  const option = identity.available_work_roles.find(option => option.role === profile?.role);
  if (!option) return { status: 403, body: { error: "work_role_denied" } };
  const responsibility = accountSuccessResponsibility(profile?.responsibility);
  if (profile?.responsibility !== undefined && (!responsibility || responsibility.workRole !== option.role)) {
    return { status: 400, body: { error: "work_profile_fields_invalid" } };
  }
  identity.work_profile = {
    role: option.role,
    projectionId: option.projectionId,
    ...(responsibility ? { responsibility: responsibility.id } : {}),
    ...(typeof profile.industry === "string" && profile.industry.trim() ? { industry: profile.industry.trim() } : {}),
    ...(typeof profile.organization === "string" && profile.organization.trim() ? { organization: profile.organization.trim() } : {}),
  };
  return { status: 200, body: { user: identity.user, work_profile: identity.work_profile } };
}
