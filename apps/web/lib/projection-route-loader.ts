import type { ActiveContextBundle } from "@integratewise/context-contracts";
import type { ResolvedProjectionProfile, ResolvedWorkView } from "@integratewise/workbench-config";

import type { AuthorizedProjectionPayload } from "@/components/projections/domain-view-shell";
import {
  isRecord,
  parseActiveContextBundle,
  parseAuthorizedProjectionPayload,
  parseResolvedProjectionProfile,
} from "@/lib/projection-runtime-contract";

export type ActiveContextState = "available" | "not_requested" | "unavailable" | "malformed";

export type ProjectionRouteResult =
  | {
      status: "ready";
      profile: ResolvedProjectionProfile;
      view: ResolvedWorkView;
      payload: AuthorizedProjectionPayload;
      activeContext: ActiveContextBundle | null;
      activeContextState: ActiveContextState;
      authorityKey: string;
    }
  | { status: "forbidden"; message: string }
  | { status: "not_found"; message: string }
  | { status: "error"; message: string };

export interface ProjectionRouteLoaderInput {
  viewPath: string;
  requestHeaders: Headers;
  fetcher?: typeof fetch;
}

const forwardedSessionHeaders = ["authorization", "cookie", "x-correlation-id"] as const;

function trustedRequestOrigin(incoming: Headers): string | null {
  const host = incoming.get("host")?.trim().toLowerCase();
  const protocol = incoming.get("x-forwarded-proto")?.trim().toLowerCase() ?? "https";
  if (!host || !["http", "https"].includes(protocol) || /[,/\\@]/.test(host)) return null;
  const hostname = host.replace(/:\d+$/, "");
  const permitted =
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname.endsWith(".spineworkspace.com") ||
    hostname.endsWith(".integratewise.ai") ||
    hostname.endsWith(".vercel.app");
  if (!permitted) return null;
  const trusted = `${protocol}://${host}`;
  const suppliedOrigin = incoming.get("origin");
  if (suppliedOrigin) {
    try {
      if (new URL(suppliedOrigin).origin !== trusted) return null;
    } catch {
      return null;
    }
  }
  return trusted;
}

function gatewayHeaders(incoming: Headers, trustedOrigin: string): Headers {
  const forwarded = new Headers({ origin: trustedOrigin });
  for (const name of forwardedSessionHeaders) {
    const value = incoming.get(name);
    if (value) forwarded.set(name, value);
  }
  return forwarded;
}

function selectedViewMatches(left: ResolvedWorkView | null, right: ResolvedWorkView | null) {
  return Boolean(
    left &&
      right &&
      left.id === right.id &&
      left.path === right.path &&
      left.kind === right.kind &&
      left.entity === right.entity
  );
}

function authorityMatches(
  resolved: ResolvedProjectionProfile,
  payload: AuthorizedProjectionPayload
): boolean {
  const composed = payload.workbench.profile;
  const tenantId = resolved.dimensions.tenantId;
  return (
    resolved.status === "configured" &&
    composed.status === "configured" &&
    Boolean(resolved.projectionId) &&
    resolved.projectionId === composed.projectionId &&
    resolved.projectionId === payload.workbench.projection_id &&
    resolved.dimensions.tenantId === composed.dimensions.tenantId &&
    resolved.dimensions.workspaceId === composed.dimensions.workspaceId &&
    resolved.dimensions.principalId === composed.dimensions.principalId &&
    resolved.dimensions.tenantId === payload.workbench.tenant_id &&
    resolved.dimensions.workspaceId === payload.workbench.workspace_id &&
    selectedViewMatches(resolved.selectedView, composed.selectedView) &&
    payload.metadata.source_tenants.length > 0 &&
    payload.metadata.source_tenants.every((sourceTenant) => sourceTenant === tenantId) &&
    Object.values(payload.workbench.entities)
      .flat()
      .every((entity) => entity.tenant_id === tenantId)
  );
}

function authorityKey(profile: ResolvedProjectionProfile, view: ResolvedWorkView): string {
  return [
    profile.dimensions.tenantId,
    profile.dimensions.workspaceId,
    profile.dimensions.principalId,
    profile.projectionId,
    view.id,
    view.path,
    view.kind,
    view.entity,
    profile.dimensions.policySnapshotId,
  ].join(":");
}

async function jsonBody(response: Response): Promise<unknown> {
  return response.json().catch(() => null);
}

function statusResult(response: Response, subject: string): ProjectionRouteResult | null {
  if (response.status === 401 || response.status === 403) {
    return { status: "forbidden", message: `The ${subject} is not permitted.` };
  }
  if (response.status === 400 || response.status === 404) {
    return { status: "not_found", message: `The ${subject} was not found.` };
  }
  if (!response.ok) return { status: "error", message: `The ${subject} is unavailable.` };
  return null;
}

export async function loadProjectionRoute({
  viewPath,
  requestHeaders,
  fetcher = fetch,
}: ProjectionRouteLoaderInput): Promise<ProjectionRouteResult> {
  const requestOrigin = trustedRequestOrigin(requestHeaders);
  if (!requestOrigin) {
    return { status: "forbidden", message: "The server request origin is not trusted." };
  }
  const headers = gatewayHeaders(requestHeaders, requestOrigin);
  const profileUrl = new URL("/api/v1/projections/profile", requestOrigin);
  profileUrl.searchParams.set("view", viewPath);

  let profileResponse: Response;
  try {
    profileResponse = await fetcher(profileUrl, { headers, cache: "no-store" });
  } catch {
    return { status: "error", message: "The server projection profile is unavailable." };
  }
  const profileStatus = statusResult(profileResponse, "server projection profile");
  if (profileStatus) return profileStatus;
  const profileEnvelope = await jsonBody(profileResponse);
  const profile = parseResolvedProjectionProfile(
    isRecord(profileEnvelope) && "profile" in profileEnvelope
      ? profileEnvelope.profile
      : profileEnvelope
  );
  const view = profile?.selectedView ?? null;
  if (
    !profile ||
    profile.status !== "configured" ||
    !profile.projectionId ||
    !view ||
    view.path !== viewPath
  ) {
    return { status: "not_found", message: "The selected server Work view was not found." };
  }

  const composeUrl = new URL(
    `/api/v1/projections/compose/${encodeURIComponent(profile.projectionId)}`,
    requestOrigin
  );
  composeUrl.searchParams.set("view", viewPath);
  let composeResponse: Response;
  try {
    composeResponse = await fetcher(composeUrl, { headers, cache: "no-store" });
  } catch {
    return { status: "error", message: "The authorized projection is unavailable." };
  }
  const composeStatus = statusResult(composeResponse, "authorized projection");
  if (composeStatus) return composeStatus;
  const payload = parseAuthorizedProjectionPayload(await jsonBody(composeResponse));
  if (!payload) {
    return { status: "error", message: "The Gateway returned an invalid projection envelope." };
  }
  if (!authorityMatches(profile, payload)) {
    return {
      status: "forbidden",
      message: "The composed projection does not match the resolved server authority.",
    };
  }

  let activeContext: ActiveContextBundle | null = null;
  let activeContextState: ActiveContextState = "not_requested";
  if (profile.dimensions.activeEntityId) {
    const contextUrl = new URL("/api/v1/context:fetch", requestOrigin);
    const contextHeaders = new Headers(headers);
    contextHeaders.set("content-type", "application/json");
    try {
      const contextResponse = await fetcher(contextUrl, {
        method: "POST",
        headers: contextHeaders,
        cache: "no-store",
        body: JSON.stringify({
          projection: { projectionId: profile.projectionId, viewId: view.id },
          selection: {
            entityId: profile.dimensions.activeEntityId,
            entityType: view.entity,
          },
          requestedScopes: ["entity", "evidence", "capabilities"],
          relationshipDepth: 1,
          returnState: {
            route: `/${view.path}`,
            projectionId: profile.projectionId,
            selectionId: profile.dimensions.activeEntityId,
          },
        }),
      });
      if (!contextResponse.ok) activeContextState = "unavailable";
      else {
        activeContext = parseActiveContextBundle(await jsonBody(contextResponse));
        activeContextState = activeContext ? "available" : "malformed";
      }
    } catch {
      activeContextState = "unavailable";
    }
  }

  return {
    status: "ready",
    profile,
    view,
    payload,
    activeContext,
    activeContextState,
    authorityKey: authorityKey(profile, view),
  };
}
