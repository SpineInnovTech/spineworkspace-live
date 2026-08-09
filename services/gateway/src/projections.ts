/**
 * Projection Endpoints — authenticated Gateway boundary.
 *
 * Browser input selects a requested view only. Identity, hostname, membership,
 * policy and authority are supplied explicitly by the verified Gateway session.
 * ProjectionEngine remains the sole SharedWorkbench/profile composer.
 */

import {
  ProjectionCompositionError,
  ProjectionEngine,
  type ProjectionRequest,
} from "@integratewise/projection-engine";
import type {
  ProjectionContextLimits,
  ProjectionManifestSource,
  ProjectionProfileFieldPolicy,
  ProjectionSourceManifest,
} from "@integratewise/workbench-config";

import {
  HOST_TO_PROJECTION,
  PROJECTION_REGISTRY,
  getProjectionOrNull,
  type ProjectionManifest,
} from "../../../apps/web/lib/projection-registry/registry";
import type { Env } from "./index";

export interface AuthenticatedProjectionContext {
  tenantId: string;
  workspaceId: string;
  principalId: string;
  hostname: string;
  roleIds: string[];
  departmentIds: string[];
  industryId: string | null;
  policySnapshotId: string;
  activeEntityId?: string | null;
  activeWorkId?: string | null;
  permissions: string[];
  entitlements: string[];
  effectiveCapabilities: string[];
  fieldPolicy: ProjectionProfileFieldPolicy;
  contextLimits: ProjectionContextLimits;
  interaction: {
    materialSignal: boolean;
    pendingProposalId: string | null;
    canApprovePendingProposal: boolean;
  };
  executableBindings: string[];
}

type ProjectionAuthorityGrant = Omit<
  AuthenticatedProjectionContext,
  "tenantId" | "workspaceId" | "principalId" | "hostname"
>;

export interface ProjectionAuthorityPorts {
  authority: {
    resolve(identity: ProjectionIdentity): Promise<ProjectionAuthorityGrant | null>;
  };
  audience: {
    resolve(identity: ProjectionIdentity): Promise<{ hostname: string } | null>;
  };
}

export interface ProjectionIdentity {
  tenantId: string;
  workspaceId: string;
  principalId: string;
}

export type ProjectionContextResolution =
  | { status: "ok"; context: AuthenticatedProjectionContext }
  | { status: "forbidden" }
  | { status: "unavailable" };

export interface ProjectionViewPolicy {
  requiredPermissions: string[];
  requiredEntitlements: string[];
  requiredCapabilities: string[];
  roleRules: string[];
  departmentRules: string[];
  industryRules: string[];
  contextRequirement: "none" | "active_entity" | "active_work";
}

export interface ProjectionPolicyOverlay {
  views: Record<string, ProjectionViewPolicy>;
}

export async function resolveAuthenticatedProjectionContext(
  identity: ProjectionIdentity,
  requestOrigin: string,
  ports: ProjectionAuthorityPorts
): Promise<ProjectionContextResolution> {
  let authority: ProjectionAuthorityGrant | null;
  let audience: { hostname: string } | null;
  try {
    [authority, audience] = await Promise.all([
      ports.authority.resolve(identity),
      ports.audience.resolve(identity),
    ]);
  } catch {
    return { status: "unavailable" };
  }
  if (!authority || !audience || !audience.hostname) return { status: "unavailable" };

  const hostname = audience.hostname.trim().toLowerCase().replace(/:\d+$/, "");
  if (requestOrigin) {
    try {
      if (new URL(requestOrigin).hostname.toLowerCase() !== hostname)
        return { status: "forbidden" };
    } catch {
      return { status: "forbidden" };
    }
  }
  return { status: "ok", context: { ...identity, hostname, ...authority } };
}

function createPolicyOverlay(manifest: ProjectionManifest): ProjectionPolicyOverlay {
  return {
    views: Object.fromEntries(
      manifest.views.map((view) => [
        view.id,
        {
          requiredPermissions: ["work:read"],
          requiredEntitlements: [`${manifest.id}-workbench`],
          requiredCapabilities: [],
          roleRules: [...manifest.roleRules],
          departmentRules: [manifest.id],
          industryRules: [],
          contextRequirement: "none" as const,
        },
      ])
    ),
  };
}

const PROJECTION_POLICY_OVERLAYS = Object.fromEntries(
  Object.values(PROJECTION_REGISTRY).map((manifest) => [manifest.id, createPolicyOverlay(manifest)])
) as Record<string, ProjectionPolicyOverlay>;

/**
 * Adapter over the existing PR #128/#130 inventory. It validates the shape and
 * passes the original view/binding arrays through; it does not maintain a
 * second host or view catalogue.
 */
const projectionManifestSource: ProjectionManifestSource = {
  resolveProjectionId(hostname) {
    if (!hostname.endsWith(".spineworkspace.com")) return null;
    const subdomain = hostname.slice(0, -".spineworkspace.com".length);
    if (!subdomain || subdomain.includes(".")) return null;
    return HOST_TO_PROJECTION[subdomain] ?? null;
  },
  getProjection(projectionId) {
    return adaptProjectionManifest(
      getProjectionOrNull(projectionId),
      PROJECTION_POLICY_OVERLAYS[projectionId]
    );
  },
};

function getEngine(env: Env): ProjectionEngine {
  return new ProjectionEngine(env, projectionManifestSource);
}

/** Route /api/v1/projections/* after Gateway authentication has completed. */
export async function routeProjectionRequest(
  request: Request,
  env: Env,
  authenticated?: AuthenticatedProjectionContext
): Promise<Response> {
  if (!authenticated) {
    return json({ error: "AUTHENTICATED_CONTEXT_REQUIRED" }, 401);
  }

  const url = new URL(request.url);
  const path = url.pathname.replace("/api/v1/projections", "");
  const requestedViewPath = url.searchParams.get("view") ?? "";
  const projectionRequest = buildProjectionRequest(authenticated, requestedViewPath);
  const authority = toProfileAuthority(authenticated);
  const engine = getEngine(env);

  try {
    if (path === "/profile" || path === "/profile/") {
      const profile = engine.resolveProfile(projectionRequest, authority);
      return json({ profile }, profile.status === "unconfigured" ? 404 : 200);
    }

    if (path === "/morning-context" || path === "/morning-context/") {
      const result = await engine.morningContext(projectionRequest);
      return json(result);
    }

    if (path.startsWith("/entity360/")) {
      const entityId = path.replace("/entity360/", "").replace(/\/$/, "");
      if (!entityId) return json({ error: "Missing entity ID" }, 400);
      const result = await engine.entity360({ ...projectionRequest, entityId });
      return json(result);
    }

    if (path === "/inbox" || path === "/inbox/") {
      const result = await engine.inbox(projectionRequest);
      return json(result);
    }

    if (path.startsWith("/compose/") || path.startsWith("/department/")) {
      const requestedDepartment = path.replace(/^\/(compose|department)\//, "").replace(/\/$/, "");
      if (!requestedDepartment) return json({ error: "Missing department" }, 400);
      if (!matchesTrustedDepartment(requestedDepartment, authenticated.departmentIds)) {
        return json({ error: "DEPARTMENT_NOT_PERMITTED" }, 403);
      }
      const result = await engine.compose(projectionRequest, authority);
      return json(result);
    }

    if (path === "/governance/board" || path === "/governance/board/") {
      const result = await engine.compose(projectionRequest, authority);
      return json({
        governance: result.workbench.governance,
        capabilities: result.workbench.capabilities,
        readiness: result.workbench.readiness,
        profile: result.workbench.profile,
        generatedAt: new Date().toISOString(),
      });
    }

    return json({ error: "Unknown projection" }, 404);
  } catch (error) {
    if (error instanceof ProjectionCompositionError) {
      return projectionCompositionErrorResponse(error);
    }
    console.error(`[projections] Engine error on ${path}:`, error);
    return json({ error: "Projection failed", detail: String(error) }, 500);
  }
}

function projectionCompositionErrorResponse(error: ProjectionCompositionError): Response {
  const statusByCode: Record<ProjectionCompositionError["code"], number> = {
    PROJECTION_AUTHORITY_REQUIRED: 401,
    PROJECTION_UNCONFIGURED: 404,
    PROJECTION_SHARED_SURFACE: 404,
    PROJECTION_INVALID_VIEW: 400,
    PROJECTION_FORBIDDEN_VIEW: 403,
  };
  return json(
    { error: error.code, ...(error.profile ? { profile: error.profile } : {}) },
    statusByCode[error.code]
  );
}

function buildProjectionRequest(
  authenticated: AuthenticatedProjectionContext,
  requestedViewPath: string
): ProjectionRequest {
  return {
    tenantId: authenticated.tenantId,
    workspaceId: authenticated.workspaceId,
    principalId: authenticated.principalId,
    hostname: authenticated.hostname,
    roleIds: [...authenticated.roleIds],
    departmentIds: [...authenticated.departmentIds],
    industryId: authenticated.industryId,
    activeEntityId: authenticated.activeEntityId ?? null,
    activeWorkId: authenticated.activeWorkId ?? null,
    policySnapshotId: authenticated.policySnapshotId,
    requestedViewPath,
  };
}

function toProfileAuthority(authenticated: AuthenticatedProjectionContext) {
  return {
    permissions: [...authenticated.permissions],
    entitlements: [...authenticated.entitlements],
    effectiveCapabilities: [...authenticated.effectiveCapabilities],
    fieldPolicy: {
      allowedFieldIds: [...authenticated.fieldPolicy.allowedFieldIds],
      deniedFieldIds: [...authenticated.fieldPolicy.deniedFieldIds],
    },
    contextLimits: { ...authenticated.contextLimits },
    interaction: { ...authenticated.interaction },
    executableBindings: [...authenticated.executableBindings],
  };
}

export function adaptProjectionManifest(
  manifest: ProjectionManifest | null,
  overlay?: ProjectionPolicyOverlay
): ProjectionSourceManifest | null {
  if (!manifest || !overlay || !Array.isArray(manifest.views)) return null;
  if (manifest.views.some((view) => !view.id || !view.path || !view.kind || !view.entity)) {
    return null;
  }
  if (manifest.views.some((view) => !overlay.views[view.id])) return null;
  return {
    ...manifest,
    views: manifest.views.map((view) => ({ ...view, ...overlay.views[view.id] })),
  } as ProjectionSourceManifest;
}

function matchesTrustedDepartment(requested: string, trusted: readonly string[]): boolean {
  const normalized = requested.trim().toLowerCase().replaceAll("_", "-");
  return trusted.some(
    (department) => department.trim().toLowerCase().replaceAll("_", "-") === normalized
  );
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, x-correlation-id",
    },
  });
}
