import type { ActiveContextBundle } from "@spineworkspace/context-contracts";
import {
  DOMAIN_REQUEST_HEADER,
  estateProjectionIdForLabel,
  type ResolvedProjectionProfile,
  type ResolvedWorkView,
} from "@spineworkspace/workbench-config";

import type { AuthorizedProjectionPayload } from "@/components/projections/domain-view-shell";
import {
  isRecord,
  parseActiveContextBundle,
  parseAuthorizedProjectionPayload,
  parseResolvedProjectionProfile,
} from "@/lib/projection-runtime-contract";
import { PROJECTION_HINT_HEADER } from "@/lib/entry-context";
import { getCorrelationId } from "@/lib/trace";
import { bearerFromRequestHeaders } from "@/lib/session";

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
  gatewayOrigin?: string;
  fetcher?: typeof fetch;
  /** Lens door `?projection=` or entry host hint — non-authoritative; Gateway decides grants. */
  projectionHint?: string | null;
  /**
   * Projection asserted by a /workspace/work/{projectionId}/{viewPath} route.
   * The projection is authority-bound, never path-selected — a mismatch
   * between the path label and the resolved profile is forbidden, not
   * a hint.
   */
  projectionId?: string;
}

const forwardedSessionHeaders = ["authorization", "cookie", "x-correlation-id"] as const;

function configuredGatewayOrigin(explicit?: string): string | null {
  const configured =
    explicit ??
    process.env.IW_GATEWAY_URL ??
    process.env.GATEWAY_URL ??
    process.env.NEXT_PUBLIC_IW_API_URL ??
    "";
  try {
    const url = new URL(configured);
    if (url.username || url.password || url.search || url.hash) return null;
    if (url.protocol !== "https:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
      return null;
    }
    return url.origin;
  } catch {
    return null;
  }
}

function gatewayHeaders(incoming: Headers): Headers {
  const forwarded = new Headers();
  for (const name of forwardedSessionHeaders) {
    const value = incoming.get(name);
    if (value) forwarded.set(name, value);
  }
  // The browser carries the session in the httpOnly iw_session/DS cookies,
  // not an Authorization header — promote the cookie to Bearer so the
  // Gateway resolves the principal. Explicit Authorization always wins.
  if (!forwarded.has("authorization")) {
    const bearer = bearerFromRequestHeaders(incoming);
    if (bearer) forwarded.set("authorization", bearer);
  }
  // Every gateway call must carry a correlation id. Forward the caller's when
  // present; generate a session-scoped one otherwise.
  if (!forwarded.has("x-correlation-id")) {
    forwarded.set("x-correlation-id", getCorrelationId());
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

function resolveLensProjectionHint(
  requestHeaders: Headers,
  explicitHint?: string | null
): string | null {
  const raw =
    explicitHint?.trim() ||
    requestHeaders.get("x-projection-query") ||
    requestHeaders.get(PROJECTION_HINT_HEADER) ||
    requestHeaders.get("x-projection-id") ||
    requestHeaders.get(DOMAIN_REQUEST_HEADER);
  if (!raw) return null;
  const normalized = raw.trim().toLowerCase().replaceAll("_", "-");
  return estateProjectionIdForLabel(normalized) ?? normalized;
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
  if (response.status === 404) {
    return { status: "error", message: `The ${subject} Gateway route is unavailable.` };
  }
  if (response.status === 400) {
    return { status: "error", message: `The ${subject} request was rejected.` };
  }
  if (!response.ok) return { status: "error", message: `The ${subject} is unavailable.` };
  return null;
}

/**
 * My Work is the projection entry. The Gateway profile selects the home view
 * for the resolved role, department, and industry. This loader then composes
 * that view through the same path as /workspace/work.
 */
export async function loadMyWorkProjection(
  input: Omit<ProjectionRouteLoaderInput, "viewPath" | "projectionId">
): Promise<ProjectionRouteResult> {
  const requestOrigin = configuredGatewayOrigin(input.gatewayOrigin);
  if (!requestOrigin) {
    return { status: "error", message: "The server Gateway target is not configured." };
  }
  const fetcher = input.fetcher ?? fetch;
  const lensProjection = resolveLensProjectionHint(input.requestHeaders, input.projectionHint);
  if (lensProjection) {
    return loadProjectionRoute({
      ...input,
      viewPath: "dashboard",
      projectionId: lensProjection,
      gatewayOrigin: requestOrigin,
      fetcher,
    });
  }
  const headers = gatewayHeaders(input.requestHeaders);
  const profileUrl = new URL("/api/v1/projections/profile", requestOrigin);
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
  if (!profile || profile.status !== "configured" || !profile.projectionId || !view) {
    // The app host is not a department subdomain. A general user starts work
    // on the Personal projection until a department host is selected.
    return loadProjectionRoute({
      ...input,
      viewPath: "dashboard",
      projectionId: "personal",
      gatewayOrigin: requestOrigin,
      fetcher,
    });
  }
  return loadProjectionRoute({
    ...input,
    viewPath: view.path,
    projectionId: profile.projectionId,
    gatewayOrigin: requestOrigin,
    fetcher,
  });
}

export async function loadProjectionRoute({
  viewPath,
  requestHeaders,
  gatewayOrigin,
  fetcher = fetch,
  projectionId,
}: ProjectionRouteLoaderInput): Promise<ProjectionRouteResult> {
  const requestOrigin = configuredGatewayOrigin(gatewayOrigin);
  if (!requestOrigin) {
    return { status: "error", message: "The server Gateway target is not configured." };
  }
  const headers = gatewayHeaders(requestHeaders);
  const profileUrl = new URL("/api/v1/projections/profile", requestOrigin);
  // Pass projection ID so gateway can resolve it without hostname dependency.
  // Auto-detect from view path when not explicitly provided (e.g., "sales/dashboard" → "sales")
  const resolvedProjectionId = projectionId ?? (viewPath.includes("/") ? viewPath.split("/")[0] : undefined);
  // Strip projection prefix from view path for the gateway (e.g., "sales/dashboard" → "dashboard")
  const gatewayViewPath = resolvedProjectionId && viewPath.startsWith(resolvedProjectionId + "/")
    ? viewPath.slice(resolvedProjectionId.length + 1)
    : viewPath;
  profileUrl.searchParams.set("view", gatewayViewPath);
  if (resolvedProjectionId) {
    profileUrl.searchParams.set("projection", resolvedProjectionId);
  }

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
    view.path !== gatewayViewPath
  ) {
    return { status: "not_found", message: "The selected server Work view was not found." };
  }
  if (projectionId && profile.projectionId !== projectionId) {
    return {
      status: "forbidden",
      message: "The requested projection does not match the resolved server authority.",
    };
  }

  const composeUrl = new URL(
    `/api/v1/projections/compose/${encodeURIComponent(profile.projectionId)}`,
    requestOrigin
  );
  composeUrl.searchParams.set("view", gatewayViewPath);
  if (resolvedProjectionId) {
    composeUrl.searchParams.set("projection", resolvedProjectionId);
  }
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
            route: `/workspace/work/${profile.projectionId}/${view.path}`,
            projectionId: profile.projectionId,
            selectionId: profile.dimensions.activeEntityId,
            // The selected entity is the contextual owner. It comes from the
            // authenticated Gateway profile, never from browser route state.
            ownerId: profile.dimensions.activeEntityId,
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
