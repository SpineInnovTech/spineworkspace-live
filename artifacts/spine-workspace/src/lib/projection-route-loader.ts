import { selectedTenantHint } from "@/lib/auth/tenant-selection";
import { canvasRequestOrigin } from "@/lib/public-request-origin";
import type { ActiveContextBundle } from "@spineworkspace/context-contracts";
import {
  canonicalProductPath,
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
import {
  configuredGatewayOrigin,
  resolveGatewayFetcher,
  resolveProjectionCanvasBinding,
  type ProjectionCanvasBinding,
} from "@/lib/server/gateway-transport";

export type ActiveContextState = "available" | "not_requested" | "unavailable" | "malformed";

export type ProjectionRouteResult =
  | {
      status: "ready";
      profile: ResolvedProjectionProfile;
      view: ResolvedWorkView;
      payload: AuthorizedProjectionPayload;
      activeContext: ActiveContextBundle | null;
      activeContextState: ActiveContextState;
      /** Work hint resolution is separate from availability of the entity view. */
      workContextState?: ActiveContextState;
      authorityKey: string;
      /** Governed nav counts composed inside the canvas authority scope. */
      navigationSummary?: WorkbenchNavigationSummary | null;
      /** Server-echoed scope actually applied to this payload. */
      activeScope?: WorkScope;
      /** Echoed team when activeScope === "team". */
      activeTeamId?: string;
      /** Server-resolved scope availability — tabs render from this only. */
      scopeAvailable?: WorkScopeAccess;
      /** Present on the consolidated RPC path — canvas.* timings + transport marker. */
      meta?: { transport?: string; timings?: Record<string, number>; correlationId?: string | null };
    }
  | { status: "forbidden"; message: string }
  | { status: "not_found"; message: string }
  | { status: "error"; message: string };

export type WorkScope = "personal" | "team" | "organization";

export interface RequestedWorkScope {
  scope: WorkScope;
  teamId?: string;
}

export interface WorkScopeAccess {
  personal: true;
  teamIds: string[];
  organization: boolean;
}

function parseScopeAccess(value: unknown): WorkScopeAccess | undefined {
  if (!isRecord(value)) return undefined;
  return {
    personal: true,
    teamIds: Array.isArray(value.teamIds)
      ? (value.teamIds as unknown[]).filter((t): t is string => typeof t === "string")
      : [],
    organization: value.organization === true,
  };
}

export interface WorkbenchNavigationSummary {
  pendingApprovals: number;
  unreadNotifications: number;
  openWork: number;
  asOf: string;
}

function parseWorkbenchNavigationSummary(value: unknown): WorkbenchNavigationSummary | null {
  if (!isRecord(value)) return null;
  const { pendingApprovals, unreadNotifications, openWork, asOf } = value;
  if (
    typeof pendingApprovals !== "number" ||
    typeof unreadNotifications !== "number" ||
    typeof openWork !== "number" ||
    typeof asOf !== "string"
  ) {
    return null;
  }
  return { pendingApprovals, unreadNotifications, openWork, asOf };
}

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
  /** When the caller already resolved the profile (e.g. My Work entry), skip a second GET. */
  seedProfile?: ResolvedProjectionProfile;
  /** Test seam: an explicit canvas binding wins over env discovery. */
  canvas?: ProjectionCanvasBinding | null;
  /** Requested work scope — a hint; the gateway authorizes before scoping. */
  scope?: RequestedWorkScope;
  /** Read hint only. The entity must already belong to the authorized payload slice. */
  selection?: { entityId?: string; workId?: string };
}

const forwardedSessionHeaders = ["authorization", "cookie", "x-correlation-id"] as const;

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
  // Audience binding: the app origin the browser is on (canvas RPC consumes
  // this; the REST path derives the same value from its Origin header).
  const requestOrigin = canvasRequestOrigin(incoming);
  if (requestOrigin) forwarded.set("x-request-origin", requestOrigin);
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

function authorityKey(
  profile: ResolvedProjectionProfile,
  view: ResolvedWorkView,
  scope?: RequestedWorkScope
): string {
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
    scope?.scope ?? "personal",
    scope?.teamId ?? "",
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

function bindActiveContext(
  result: Extract<ProjectionRouteResult, { status: "ready" }>,
  entityId: string | null | undefined,
  entityType: string
): ProjectionRouteResult {
  const context = result.activeContext;
  if (!context) return result;
  const unavailable = { ...result, activeContext: null, activeContextState: "unavailable" as const };
  if (!entityId) return unavailable;
  const dimensions = result.profile.dimensions;
  if (
    context.selection.entityId !== entityId ||
    context.selection.entityType !== entityType ||
    context.tenantId !== dimensions.tenantId ||
    context.principal.principalId !== dimensions.principalId ||
    context.projection.projectionId !== result.profile.projectionId ||
    (context.projection.viewId !== undefined && context.projection.viewId !== result.view.id) ||
    (context.principal.workspaceId !== undefined && context.principal.workspaceId !== dimensions.workspaceId) ||
    (context.returnState.projectionId !== undefined && context.returnState.projectionId !== result.profile.projectionId) ||
    (context.returnState.selectionId !== undefined && context.returnState.selectionId !== entityId) ||
    (context.returnState.ownerId !== undefined && context.returnState.ownerId !== entityId)
  ) {
    return { status: "forbidden", message: "The selected context does not match the resolved server authority." };
  }
  if (context.projection.viewId === undefined || context.principal.workspaceId === undefined) return unavailable;
  return result;
}

/** Resolve a URL selection only after compose has established its readable entity slice. */
async function withRequestedSelection(
  result: ProjectionRouteResult,
  selection: ProjectionRouteLoaderInput["selection"],
  requestOrigin: string,
  headers: Headers,
  fetcher: typeof fetch
): Promise<ProjectionRouteResult> {
  if (result.status !== "ready") return result;
  const requestedEntityId = selection?.entityId?.trim();
  const workId = selection?.workId?.trim();
  if (!requestedEntityId && !workId) {
    const activeEntityId = result.profile.dimensions.activeEntityId;
    const activeEntity = Object.values(result.payload.workbench.entities).flat()
      .find((record) => record.id === activeEntityId);
    return bindActiveContext(result, activeEntityId, activeEntity?.entity_type ?? result.view.entity);
  }
  const entityId = requestedEntityId || result.profile.dimensions.activeEntityId;
  if (!entityId) return { ...result, activeContext: null, activeContextState: "not_requested", workContextState: "unavailable" };
  const entity = Object.values(result.payload.workbench.entities).flat()
    .find((record) => record.id === entityId);
  if (!entity && requestedEntityId) {
    return { status: "forbidden", message: "The selected entity is not in the authorized projection." };
  }

  // Clear the prior owner immediately, including when the new read fails. A query
  // hint must never leave another entity's evidence/actions beneath its URL.
  const selectedResult = {
    ...result,
    activeContext: null,
    activeContextState: "unavailable" as ActiveContextState,
    workContextState: workId ? "unavailable" as const : "not_requested" as const,
  };
  const contextHeaders = new Headers(headers);
  contextHeaders.set("content-type", "application/json");
  let response: Response;
  try {
    response = await fetcher(new URL("/api/v1/context:fetch", requestOrigin), {
      method: "POST", headers: contextHeaders, cache: "no-store",
      body: JSON.stringify({
        projection: { projectionId: result.profile.projectionId, viewId: result.view.id },
        selection: { entityId, entityType: entity?.entity_type ?? result.view.entity },
        ...(workId ? { workId } : {}),
        requestedScopes: ["entity", "evidence", "capabilities"],
        relationshipDepth: 1,
        returnState: {
          route: canonicalProductPath(`/workspace/work/${result.profile.projectionId}/${result.view.path}`) ?? "/work",
          projectionId: result.profile.projectionId,
          selectionId: entityId,
          ownerId: entityId,
          ...(workId ? { workId } : {}),
        },
      }),
    });
  } catch {
    return selectedResult;
  }
  if (response.status === 401 || response.status === 403) {
    return { status: "forbidden", message: "The selected entity context is not permitted." };
  }
  if (!response.ok) return selectedResult;
  const context = parseActiveContextBundle(await jsonBody(response));
  if (!context) return { ...selectedResult, activeContextState: "malformed" };
  const bound = bindActiveContext({ ...selectedResult, activeContext: context, activeContextState: "available" }, entityId, entity?.entity_type ?? result.view.entity);
  if (bound.status !== "ready" || !bound.activeContext || !workId) return bound;
  const workRoot = bound.activeContext.workRoot;
  if (!workRoot) return { ...bound, workContextState: "unavailable" };
  const linkedEntityIsReadable = workRoot.linkedEntityId === entityId ||
    Object.values(result.payload.workbench.entities).flat().some(record => record.id === workRoot.linkedEntityId);
  if (workRoot.workId !== workId || !linkedEntityIsReadable ||
    (bound.activeContext.returnState.workId !== undefined && bound.activeContext.returnState.workId !== workId)) {
    return { status: "forbidden", message: "The requested Work does not match the verified entity context." };
  }
  return { ...bound, workContextState: "available" };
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
  const fetcher = input.fetcher ?? await resolveGatewayFetcher();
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

  // One governed canvas query answers the whole home view when bound.
  // `x-canvas-transport: rest` forces the multi-read path — measurement escape
  // hatch only; governed decisions are identical on both transports.
  const canvasDisabled = input.requestHeaders.get("x-canvas-transport") === "rest";
  const myWorkCanvas =
    input.canvas !== undefined
      ? input.canvas
      : input.fetcher || canvasDisabled
        ? null
        : await resolveProjectionCanvasBinding();
  if (myWorkCanvas) {
    const canvasResult = await loadProjectionRouteCanvas(
      myWorkCanvas,
      headers,
      undefined,
      undefined,
      input.scope
    );
    if (canvasResult) return withRequestedSelection(canvasResult, input.selection, requestOrigin, headers, fetcher);
  }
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
    seedProfile: profile,
    gatewayOrigin: requestOrigin,
    fetcher,
  });
}

/**
 * Consolidated canvas read — one governed RPC resolves session + authority
 * once on the gateway and returns {profile, payload, activeContext} together.
 * Returns null on transport failure so the caller degrades to the multi-read
 * path; governed answers (401/403/404/5xx) are mapped, not retried.
 */
async function loadProjectionRouteCanvas(
  canvas: ProjectionCanvasBinding,
  headers: Headers,
  projectionId: string | undefined,
  gatewayViewPath: string | undefined,
  scope?: RequestedWorkScope
): Promise<ProjectionRouteResult | null> {
  const bearer = (headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  let result: { status: number; body: unknown };
  try {
    result = await canvas.query({
      op: "canvas",
      bearerToken: bearer,
      requestedTenantId: await selectedTenantHint(headers, bearer) ?? undefined,
      requestOrigin: headers.get("x-request-origin") ?? undefined,
      correlationId: headers.get("x-correlation-id") ?? undefined,
      canvas: {
        viewPath: gatewayViewPath || undefined,
        projectionId,
        scope,
      },
    });
  } catch {
    return null; // RPC plane failed — degrade to the multi-read path.
  }

  if (result.status !== 200) {
    const response = new Response(null, { status: result.status });
    return statusResult(response, "server projection canvas") ??
      { status: "error", message: "The server projection canvas is unavailable." };
  }

  const body = result.body;
  if (!isRecord(body)) {
    return { status: "error", message: "The canvas returned an invalid envelope." };
  }
  const profileEnvelope = body.profile;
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
    (gatewayViewPath !== undefined && view.path !== gatewayViewPath)
  ) {
    return { status: "not_found", message: "The selected server Work view was not found." };
  }
  if (projectionId && profile.projectionId !== projectionId) {
    return {
      status: "forbidden",
      message: "The requested projection does not match the resolved server authority.",
    };
  }

  const payload = parseAuthorizedProjectionPayload(body.payload);
  if (!payload) {
    return { status: "error", message: "The canvas returned an invalid projection envelope." };
  }
  if (!authorityMatches(profile, payload)) {
    return {
      status: "forbidden",
      message: "The composed projection does not match the resolved server authority.",
    };
  }

  if (scope) {
    const access = parseScopeAccess(body.scopeAccess);
    if (
      body.activeScope !== scope.scope ||
      (scope.scope === "team" && (!scope.teamId || body.activeTeamId !== scope.teamId || !access?.teamIds.includes(scope.teamId))) ||
      (scope.scope === "organization" && !access?.organization)
    ) {
      return { status: "forbidden", message: "The composed work scope does not match the authorized request." };
    }
  }

  const canvasContextState =
    body.activeContextState === "available" ||
    body.activeContextState === "unavailable" ||
    body.activeContextState === "not_requested"
      ? body.activeContextState
      : "not_requested";
  let activeContext: ActiveContextBundle | null = null;
  let activeContextState: ActiveContextState = canvasContextState;
  if (canvasContextState === "available") {
    activeContext = parseActiveContextBundle(body.activeContext);
    activeContextState = activeContext ? "available" : "malformed";
  }

  const meta =
    isRecord(body.meta) && body.meta.transport === "canvas-rpc"
      ? (body.meta as { transport: string; timings?: Record<string, number>; correlationId?: string | null })
      : undefined;

  return {
    status: "ready",
    profile,
    view,
    payload,
    activeContext,
    activeContextState,
    authorityKey: authorityKey(profile, view, scope),
    navigationSummary: parseWorkbenchNavigationSummary(body.navigationSummary),
    activeScope:
      body.activeScope === "team" || body.activeScope === "organization" || body.activeScope === "personal"
        ? body.activeScope
        : undefined,
    activeTeamId: typeof body.activeTeamId === "string" ? body.activeTeamId : undefined,
    scopeAvailable: parseScopeAccess(body.scopeAccess),
    meta,
  };
}

export async function loadProjectionRoute({
  viewPath,
  requestHeaders,
  gatewayOrigin,
  fetcher: inputFetcher,
  projectionId,
  seedProfile,
  canvas: inputCanvas,
  scope: inputScope,
  selection,
}: ProjectionRouteLoaderInput): Promise<ProjectionRouteResult> {
  const requestOrigin = configuredGatewayOrigin(gatewayOrigin);
  if (!requestOrigin) {
    return { status: "error", message: "The server Gateway target is not configured." };
  }
  const fetcher = inputFetcher ?? await resolveGatewayFetcher();
  const headers = gatewayHeaders(requestHeaders);
  // Pass projection ID so gateway can resolve it without hostname dependency.
  // Auto-detect from view path when not explicitly provided (e.g., "sales/dashboard" → "sales"),
  // but guard against scope prefixes ("team", "organization") so namespaced routes are not broken.
  const cleanViewPath = viewPath.trim().replace(/^\/+|\/+$/g, "");
  const firstSegment = cleanViewPath.includes("/") ? cleanViewPath.split("/")[0] : "";
  const isScopePrefix = firstSegment === "team" || firstSegment === "organization";
  const resolvedProjectionId = projectionId ?? (!isScopePrefix && firstSegment ? firstSegment : undefined);
  // Strip projection prefix from view path for the gateway (e.g., "sales/dashboard" → "dashboard")
  const gatewayViewPath = resolvedProjectionId && cleanViewPath.startsWith(resolvedProjectionId + "/")
    ? cleanViewPath.slice(resolvedProjectionId.length + 1)
    : cleanViewPath;

  // One governed canvas query answers the whole view when the binding exists —
  // an explicit fetcher means a test/dev override, so stay on the multi-read path.
  const canvasOff = requestHeaders.get("x-canvas-transport") === "rest";
  const canvasBinding =
    inputCanvas !== undefined
      ? inputCanvas
      : inputFetcher || canvasOff
        ? null
        : await resolveProjectionCanvasBinding();
  if (canvasBinding) {
    const canvasResult = await loadProjectionRouteCanvas(
      canvasBinding,
      headers,
      resolvedProjectionId,
      gatewayViewPath,
      inputScope
    );
    if (canvasResult) return withRequestedSelection(canvasResult, selection, requestOrigin, headers, fetcher);
  }

  // The REST compose contract has no work-scope authority. A failed or
  // unbound canvas must not silently show personal/unscoped work under a
  // Team or Organization destination.
  if (inputScope && inputScope.scope !== "personal") {
    return { status: "error", message: "Scoped work is unavailable. Retry when the workspace canvas is available." };
  }

  let profile: ResolvedProjectionProfile | null = null;
  if (
    seedProfile &&
    seedProfile.status === "configured" &&
    seedProfile.projectionId &&
    (seedProfile.selectedView?.path ?? "").replace(/^\/+|\/+$/g, "") === gatewayViewPath &&
    (!projectionId || seedProfile.projectionId === projectionId)
  ) {
    profile = seedProfile;
  } else {
    const profileUrl = new URL("/api/v1/projections/profile", requestOrigin);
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
    profile = parseResolvedProjectionProfile(
      isRecord(profileEnvelope) && "profile" in profileEnvelope
        ? profileEnvelope.profile
        : profileEnvelope
    );
  }

  const view = profile?.selectedView ?? null;
  if (
    !profile ||
    profile.status !== "configured" ||
    !profile.projectionId ||
    !view ||
    (view.path ?? "").replace(/^\/+|\/+$/g, "") !== gatewayViewPath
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
  type ContextFetchResult = {
    activeContext: ActiveContextBundle | null;
    activeContextState: ActiveContextState;
  };

  const composePromise = (async (): Promise<
    ProjectionRouteResult | { payload: AuthorizedProjectionPayload }
  > => {
    try {
      const composeResponse = await fetcher(composeUrl, { headers, cache: "no-store" });
      const composeStatus = statusResult(composeResponse, "authorized projection");
      if (composeStatus) return composeStatus;
      const payload = parseAuthorizedProjectionPayload(await jsonBody(composeResponse));
      if (!payload) {
        return { status: "error", message: "The Gateway returned an invalid projection envelope." };
      }
      if (!authorityMatches(profile!, payload)) {
        return {
          status: "forbidden",
          message: "The composed projection does not match the resolved server authority.",
        };
      }
      return { payload };
    } catch {
      return { status: "error", message: "The authorized projection is unavailable." };
    }
  })();

  const contextPromise: Promise<ContextFetchResult> = profile.dimensions.activeEntityId && !selection?.entityId?.trim() && !selection?.workId?.trim()
    ? (async () => {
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
                route: canonicalProductPath(`/workspace/work/${profile.projectionId}/${view.path}`) ?? "/work",
                projectionId: profile.projectionId,
                selectionId: profile.dimensions.activeEntityId,
                ownerId: profile.dimensions.activeEntityId,
              },
            }),
          });
          if (!contextResponse.ok) {
            return { activeContext: null, activeContextState: "unavailable" as const };
          }
          const activeContext = parseActiveContextBundle(await jsonBody(contextResponse));
          return {
            activeContext,
            activeContextState: activeContext ? ("available" as const) : ("malformed" as const),
          };
        } catch {
          return { activeContext: null, activeContextState: "unavailable" as const };
        }
      })()
    : Promise.resolve({ activeContext: null, activeContextState: "not_requested" as const });

  const [composeResult, contextResult] = await Promise.all([composePromise, contextPromise]);

  if ("status" in composeResult) return composeResult;
  const { payload } = composeResult;
  const { activeContext, activeContextState } = contextResult;

  return withRequestedSelection({
    status: "ready",
    profile,
    view,
    payload,
    activeContext,
    activeContextState,
    authorityKey: authorityKey(profile, view),
  }, selection, requestOrigin, headers, fetcher);
}
