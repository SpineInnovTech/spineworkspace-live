import { WORK_ROLE_OPTIONS, workProfileFromMetadata, workRoleOption, type WorkProfile, type WorkRole } from "@spineworkspace/workbench-config";
import { bearerFromRequestHeaders } from "@/lib/session";
import { resolveCapabilityActor } from "@/lib/capability/actor";
import { configuredGatewayOrigin, resolveGatewayFetcher } from "./gateway-transport";

export interface WorkspaceIdentity {
  userId: string; email: string | null; name: string | null;
  tenantId: string | null; tenantName: string | null; workspaceId: string | null;
  membershipRole: string | null;
  roles: string[]; accessibleDomains: string[]; workProfile: WorkProfile | null;
  needsWorkspace: boolean; needsTenantSelection: boolean; needsWorkProfile: boolean;
  availableWorkRoles: WorkRole[];
}

const stringValue = (value: unknown): string | null => typeof value === "string" && value.trim() ? value : null;
const record = (value: unknown): Record<string, unknown> => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};

/** Gateway verifies identity and resolves durable membership on every read. */
export async function readWorkspaceIdentity(incoming: Headers): Promise<{ status: number; user: WorkspaceIdentity | null }> {
  if (process.env.NODE_ENV !== "production" && (incoming.get("x-workbench-qa") === "true" || incoming.get("cookie")?.includes("iw_qa=true") || process.env.PLAYWRIGHT === "true")) {
    const hint = incoming.get("x-projection-hint") || "account-success";
    return {
      status: 200,
      user: {
        userId: "qa-user-001",
        email: "qa@spineworkspace.com",
        name: "Visual QA",
        tenantId: "tenant-acme",
        tenantName: "Acme Corporation",
        workspaceId: "wsp_acme",
        membershipRole: "admin",
        roles: ["admin"],
        workProfile: {
          role: "cs-manager",
          projectionId: hint,
          industry: "saas",
        },
        accessibleDomains: [
          "account-success", "bizops", "finance", "it-admin", "marketing",
          "personal", "procurement", "product-engineering", "revops", "salesops",
          "service", "student-teacher", "leads", "support", "content",
          "brandstore", "humanresources", "legal", "ops", "founderops",
          "business-intelligence", "campaigns", "knowledge-management",
          "technical-account-success", "book-of-records"
        ],
        needsWorkspace: false,
        needsTenantSelection: false,
        needsWorkProfile: false,
        availableWorkRoles: WORK_ROLE_OPTIONS.map((option) => option.role),
      }
    };
  }
  const bearer = bearerFromRequestHeaders(incoming);
  if (!bearer) return { status: 401, user: null };
  const origin = configuredGatewayOrigin();
  if (!origin) return { status: 503, user: null };
  try {
    const response = await (await resolveGatewayFetcher())(`${origin}/api/v1/auth/me`, {
      headers: { authorization: bearer, ...(incoming.get("cookie") ? { cookie: incoming.get("cookie")! } : {}) }, cache: "no-store", signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return { status: response.status === 401 || response.status === 403 ? response.status : 503, user: null };
    const body = record(await response.json());
    const actor = record(body.user);
    const userId = stringValue(actor.id);
    if (!userId) return { status: 503, user: null };
    const tenant = record(body.tenant);
    const tenantId = stringValue(body.tenant_id);
    const membershipRole = stringValue(actor.role);
    let workspaceId =
      stringValue(body.workspace_id) ||
      stringValue(body.workspaceId) ||
      null;
    if (tenantId && !workspaceId) {
      // Gateway /auth/me currently reports durable membership without its
      // workspace ID. Resolve that scope through the existing verified actor
      // endpoint; absence is not permission to infer or create a workspace.
      const scopedActor = await resolveCapabilityActor(new Request(`${origin}/api/v1/auth/me`, { headers: incoming }));
      if (!scopedActor) return { status: 503, user: null };
      if (scopedActor.actorId !== userId || scopedActor.tenantId !== tenantId) {
        return { status: 403, user: null };
      }
      workspaceId = scopedActor.workspaceId;
    }
    const workProfile = workProfileFromMetadata({ work_profile: body.work_profile });
    return { status: 200, user: {
      userId, email: stringValue(actor.email), name: stringValue(actor.name), tenantId, tenantName: stringValue(tenant.name),
      workspaceId,
      membershipRole, roles: membershipRole ? [membershipRole] : [], workProfile,
      accessibleDomains: Array.isArray(body.allowed_domains) ? body.allowed_domains.filter((id): id is string => typeof id === "string") : [],
      needsWorkspace: (!workspaceId || !tenantId) && body.needsTenantSelection !== true,
      needsTenantSelection: body.needsTenantSelection === true,
      needsWorkProfile: Boolean(tenantId && (body.needs_work_profile === true || !workProfile)),
      availableWorkRoles: Array.isArray(body.available_work_roles) ? body.available_work_roles.flatMap((value) => {
        const option = workRoleOption(record(value).role);
        return option ? [option.role] : [];
      }) : [],
    } };
  } catch { return { status: 503, user: null }; }
}
