import "server-only";

import { BOARD_SCOPE_HEADER, boardScopeKey } from "../../board-scope";
import { isSameOriginMutation } from "../request-origin";
import { appendAudit, listAuditForTarget } from "./audit";
import {
  BoardAuthorizationError,
  requirePermission,
  resolveBoardActor,
} from "./authority";
import {
  activateVersion,
  BoardBlockedError,
  BoardConflictError,
  BoardNotFoundError,
  createDraft,
  getVersion,
  listVersions,
  observeActive,
  previewImpact,
  rollbackTo,
  validateVersion,
} from "./config";
import { BoardStoreUnavailableError } from "./db";
import { buildOverview } from "./overview";
import { matchBoardRoute, type BoardAction } from "./route-permissions";
import { loadSurface, SURFACE_DEFINITIONS } from "./surfaces";
import type { BoardActor } from "./types";
import { asArray, asRecord, callGateway, CONTRACT_PATHS, text } from "./upstream";

/**
 * Single server-side enforcement point for the Platform Board API.
 *
 * Order of operations, always:
 *   1. resolve the actor from the verified session (401 if none)
 *   2. match the route (404 if none)
 *   3. check the permission the route declares (403 if missing)
 *   4. run the handler
 *
 * A handler cannot be reached without step 3, because the check happens here
 * rather than inside each handler.
 */

export interface BoardApiResult {
  status: number;
  body: unknown;
  headers?: Record<string, string>;
}

const NO_STORE = {
  "Cache-Control": "private, no-store",
  Vary: "Cookie",
} as const;

function ok(data: unknown, traceId: string, status = 200): BoardApiResult {
  return { status, body: { ok: true, data, traceId }, headers: NO_STORE };
}

function fail(
  status: number,
  code: string,
  message: string,
  traceId: string,
  extra: Record<string, unknown> = {}
): BoardApiResult {
  return {
    status,
    body: { ok: false, error: { code, message, ...extra }, traceId },
    headers: NO_STORE,
  };
}

async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    return asRecord(await request.json());
  } catch {
    return null;
  }
}

/**
 * Record a denied attempt. A denial is evidence, so it belongs in the trail —
 * but a store failure must never turn a 403 into a 500.
 */
async function recordDenial(actor: BoardActor, action: string, target: string, reason: string) {
  try {
    await appendAudit(actor, {
      action,
      targetType: "board_route",
      targetId: target,
      outcome: "denied",
      detail: { reason },
    });
  } catch {
    // The denial itself is still enforced; only the evidence write failed.
  }
}

interface HandlerInput {
  actor: BoardActor;
  request: Request;
  params: string[];
}

type Handler = (input: HandlerInput) => Promise<BoardApiResult>;

const handlers: Record<BoardAction, Handler> = {
  /**
   * The Board's own statement of who the caller is. Navigation is driven by
   * this rather than by a Gateway projection, so an unreachable Gateway cannot
   * make a valid session look unauthenticated.
   */
  "actor.read": async ({ actor }) => {
    return ok(
      {
        userId: actor.userId,
        tenantId: actor.tenantId,
        workspaceId: actor.workspaceId,
        role: actor.role,
        profile: actor.profile,
        via: actor.via,
        permissions: actor.permissions,
        policyVersion: actor.policyVersion,
      },
      actor.traceId
    );
  },

  "overview.read": async ({ actor, request }) => {
    const overview = await buildOverview({ actor, request });
    return ok(overview, actor.traceId);
  },

  "surface.read": async ({ actor, request, params }) => {
    const id = params[0];
    const definition = SURFACE_DEFINITIONS[id];
    if (!definition) {
      return fail(404, "unknown_surface", `No Board surface is registered as "${id}".`, actor.traceId);
    }
    // A surface may require more than the route's baseline `board.read`.
    requirePermission(actor, definition.permission);
    const surface = await loadSurface({ actor, request }, id);
    if (!surface) {
      return fail(404, "unknown_surface", `No Board surface is registered as "${id}".`, actor.traceId);
    }
    return ok(surface, actor.traceId);
  },

  "configuration.list": async ({ actor }) => {
    const versions = await listVersions(actor);
    return ok(
      { workspaceId: actor.workspaceId, asOf: new Date().toISOString(), versions },
      actor.traceId
    );
  },

  "configuration.draft.create": async ({ actor, request }) => {
    const body = await readJson(request);
    if (!body || !asRecord(body.payload)) {
      return fail(400, "invalid_payload", "A JSON object under `payload` is required.", actor.traceId);
    }
    const version = await createDraft(actor, body.payload as Record<string, unknown>);
    return ok({ version }, actor.traceId, 201);
  },

  "configuration.version.read": async ({ actor, params }) => {
    const version = await getVersion(actor, params[0]);
    if (!version) {
      return fail(404, "not_found", "Configuration version not found.", actor.traceId);
    }
    return ok({ version }, actor.traceId);
  },

  "configuration.version.audit": async ({ actor, params }) => {
    const events = await listAuditForTarget(actor, "config_version", params[0]);
    return ok({ events }, actor.traceId);
  },

  "configuration.version.validate": async ({ actor, params }) => {
    const result = await validateVersion(actor, params[0]);
    return ok(result, actor.traceId);
  },

  "configuration.version.impact": async ({ actor, params, request }) => {
    const preview = await previewImpact(actor, params[0], request);
    return ok({ preview }, actor.traceId);
  },

  "configuration.version.activate": async ({ actor, params, request }) => {
    const body = await readJson(request);
    if (!body || typeof body.payloadHash !== "string" || typeof body.expectedRuntimeRevision !== "string" ||
        !(body.expectedActiveVersionId === null || typeof body.expectedActiveVersionId === "string")) {
      return fail(400, "invalid_preview", "The exact hash and reviewed workspace baseline are required.", actor.traceId);
    }
    const result = await activateVersion(actor, params[0], {
      payloadHash: body.payloadHash, expectedRuntimeRevision: body.expectedRuntimeRevision,
      expectedActiveVersionId: body.expectedActiveVersionId,
    }, request);
    return ok(result, actor.traceId);
  },

  "configuration.version.rollback": async ({ actor, params }) => {
    const version = await rollbackTo(actor, params[0]);
    return ok({ version }, actor.traceId, 201);
  },

  "configuration.observe": async ({ actor, request }) => {
    const result = await observeActive(actor, request);
    return ok(result, actor.traceId);
  },

  "connection.read": async ({ actor, request, params }) => {
    const id = params[0];
    if (!/^[a-z0-9_-]{1,256}$/i.test(id)) {
      return fail(404, "connection_not_found", "No matching connection is available in this workspace.", actor.traceId);
    }
    const outcome = await callGateway<unknown>(request, actor, CONTRACT_PATHS.connection(id));
    if (!outcome.ok) {
      if (outcome.status === 404) {
        return fail(404, "connection_not_found", "No matching connection is available in this workspace.", actor.traceId);
      }
      return fail(
        outcome.state === "denied" ? 403 : outcome.state === "not_configured" ? 503 : 502,
        outcome.state,
        outcome.reason,
        actor.traceId
      );
    }
    const record = asRecord(outcome.data);
    const connection = asRecord(record?.data);
    if (!connection || connection.connectionId !== id) {
      return fail(502, "invalid_upstream_response", "The connection owner returned no matching record.", actor.traceId);
    }
    if (connection.tenantId !== actor.tenantId || connection.workspaceId !== actor.workspaceId) {
      return fail(404, "connection_not_found", "No matching connection is available in this workspace.", actor.traceId);
    }
    const sourceFacts = asRecord(connection.facts);
    const fact = (name: string) => {
      const value = asRecord(sourceFacts?.[name]);
      const state = value?.state;
      const evidence = asRecord(value?.evidence);
      return {
        state: state === "yes" || state === "no" ? state : "unknown",
        reason: text(value?.reason, "No reason reported"),
        evidenceSource: text(evidence?.source),
        observedAt: text(evidence?.observedAt),
      };
    };
    const strings = (value: unknown) => (asArray(value) ?? []).filter((item): item is string => typeof item === "string");
    const authority = asRecord(connection.authority);
    const owner = asRecord(connection.owner);
    const provenance = asRecord(connection.provenance);
    return ok(
      {
        connection: {
          id,
          displayName: text(connection.displayName, id),
          provider: text(connection.provider, "unknown"),
          authorizationStatus: text(connection.authorizationStatus, "unknown"),
          health: text(connection.health, "unknown"),
          kind: text(connection.kind, "unknown"),
          transport: text(connection.transport, "unknown"),
          custody: text(connection.custody, "unspecified"),
          workspaceId: actor.workspaceId,
          ownerId: text(owner?.actorId),
          ownerKind: text(owner?.kind),
          provenanceSource: text(provenance?.source),
          discoveredAt: text(provenance?.discoveredAt),
          authorityKind: text(authority?.kind),
          capabilityVersion: text(connection.capabilityVersion),
          updatedAt: text(connection.updatedAt),
          revokedAt: text(connection.revokedAt),
          authorityConfirmedAt: text(authority?.confirmedAt),
          requestedScopes: strings(connection.requestedScopes),
          grantedScopes: strings(connection.grantedScopes),
          facts: {
            connected: fact("connected"),
            executable: fact("executable"),
            ingestible: fact("ingestible"),
            persistent: fact("persistent"),
          },
          grants: (asArray(connection.grants) ?? []).flatMap((item) => {
            const grant = asRecord(item);
            const grantId = text(grant?.grantId);
            return grant && grantId && grant.connectionId === id && grant.tenantId === actor.tenantId ? [{
              id: grantId,
              status: text(grant.status, "unknown"),
              scopes: strings(grant.scopes),
              grantedAt: text(grant.grantedAt),
              expiresAt: text(grant.expiresAt),
              revokedAt: text(grant.revokedAt),
            }] : [];
          }),
          consumers: (asArray(connection.consumers) ?? []).flatMap((item) => {
            const consumer = asRecord(item);
            const consumerId = text(consumer?.consumerId);
            return consumer && consumerId && consumer.connectionId === id ? [{
              id: consumerId,
              label: text(consumer.label, "Unnamed consumer"),
              kind: text(consumer.kind, "unknown"),
              status: text(consumer.status, "unknown"),
              addedAt: text(consumer.addedAt),
              revokedAt: text(consumer.revokedAt),
            }] : [];
          }),
          capabilityRoutes: (asArray(connection.capabilityRoutes) ?? []).flatMap((item) => {
            const route = asRecord(item);
            const routeId = text(route?.routeId);
            return route && routeId && route.connectionId === id ? [{
              id: routeId,
              riskClass: text(route.riskClass, "unknown"),
              capabilityId: text(route.capabilityId, "unknown"),
              operation: text(route.operation, "unknown"),
              enabled: route.enabled === true,
              requiresApproval: route.requiresApproval === true,
            }] : [];
          }),
        },
        asOf: outcome.asOf,
        source: "MarketplaceInstallation connection reference",
      },
      actor.traceId
    );
  },
};

export async function dispatchBoardRequest(
  request: Request,
  segments: string[]
): Promise<BoardApiResult> {
  const path = segments.join("/");

  const actor = await resolveBoardActor(request);
  if (!actor) {
    return fail(401, "unauthorized", "Sign in to use the Platform Board.", "unauthenticated");
  }

  const matched = matchBoardRoute(request.method, path);
  if (!matched) {
    return fail(
      404,
      "not_found",
      `No Board route matches ${request.method} /${path}.`,
      actor.traceId
    );
  }

  if (request.method === "POST") {
    if (request.headers.has("cookie") && !isSameOriginMutation(request)) {
      return fail(403, "origin_rejected", "Request origin was rejected.", actor.traceId);
    }
    const expectedScope = request.headers.get(BOARD_SCOPE_HEADER);
    if (expectedScope !== null && expectedScope !== boardScopeKey(actor)) {
      return fail(409, "scope_changed", "Your workspace or session changed. Refresh the page before continuing.", actor.traceId);
    }
  }

  try {
    requirePermission(actor, matched.rule.permission);
  } catch (error) {
    if (error instanceof BoardAuthorizationError) {
      await recordDenial(actor, matched.rule.action, path, error.message);
      return fail(error.status, "forbidden", error.message, actor.traceId, {
        requiredPermission: error.requiredPermission,
      });
    }
    throw error;
  }

  try {
    return await handlers[matched.rule.action]({
      actor,
      request,
      params: matched.params,
    });
  } catch (error) {
    if (error instanceof BoardAuthorizationError) {
      await recordDenial(actor, matched.rule.action, path, error.message);
      return fail(error.status, "forbidden", error.message, actor.traceId, {
        requiredPermission: error.requiredPermission,
      });
    }
    if (error instanceof BoardNotFoundError) {
      return fail(404, "not_found", error.message, actor.traceId);
    }
    if (error instanceof BoardBlockedError) {
      return fail(409, "blocked", error.message, actor.traceId, { reason: error.reason });
    }
    if (error instanceof BoardConflictError) {
      return fail(409, "conflict", error.message, actor.traceId);
    }
    if (error instanceof BoardStoreUnavailableError) {
      return fail(503, error.reason, error.message, actor.traceId);
    }
    return fail(
      500,
      "internal_error",
      error instanceof Error ? error.message : "The Board could not complete this request.",
      actor.traceId
    );
  }
}
