/**
 * ProjectionCanvas — SQL-canvas query boundary for the workbench.
 *
 * The workbench's Cloudflare binding calls `query()` over the service binding
 * (WorkerEntrypoint RPC), not REST. The descriptor it passes is a query: which
 * projection surface, which view, which selection. Session verification,
 * membership sync, authority resolution, and policy enforcement all happen
 * inside this boundary before any SQL runs — the same resolution chain the
 * REST pipeline runs, exposed as a typed RPC instead of an HTTP hop.
 *
 * Governed writes (propose/approve/execute) are NOT here: they remain on the
 * REST boundary where governance middleware runs. This entrypoint is reads
 * only — projections (profile/compose/entity360/inbox/governance) and the
 * active-context fetch.
 */

import { WorkerEntrypoint } from "cloudflare:workers";

import type { Env } from "./index";
import {
  contextConfigPinFromEnv,
  deriveContextPermissions,
  routeContextFetchRequest,
} from "./context-fetch";
import { findTenantPrimaryWorkspaceId } from "./external-workspace";
import { resolveIdentityPrincipal } from "./identity-principal";
import { resolveAuthenticatedProjectionContext, routeProjectionRequest } from "./projections";
import { ensureVerifiedTenantMembership } from "./tenant-membership-sync";
import { contextEmptyStateResponse, resolveWorkbenchState } from "./universal-entry";
import { projectionAuthorityPorts } from "./index";

const CANVAS_INTERNAL_ORIGIN = "https://projection-canvas.internal";

/**
 * Query descriptor the workbench binding sends. `path` is the projection
 * sub-route ("/profile", "/compose/account-success", "/entity360/{id}",
 * "/inbox", "/governance/board") including its ?view=/?projection= params, so
 * every read surface the ProjectionEngine already serves is reachable through
 * the same query shape.
 */
export interface ProjectionCanvasQuery {
  op: "projections" | "context";
  /** Descope session JWT — verified inside this boundary; never trusted. */
  bearerToken: string;
  /** Origin of the calling app (audience binding); empty skips the check. */
  requestOrigin?: string;
  correlationId?: string;
  /** op "projections": sub-path after /api/v1/projections, incl. ?query. */
  path?: string;
  /** op "context": the bounded selection/projection input object. */
  body?: unknown;
}

export interface ProjectionCanvasResult {
  status: number;
  body: unknown;
}

function result(status: number, body: unknown): ProjectionCanvasResult {
  return { status, body };
}

async function jsonResult(response: Response): Promise<ProjectionCanvasResult> {
  const body = await response.json().catch(() => null);
  return { status: response.status, body };
}

interface CanvasSession {
  tenantId: string;
  principalId: string;
  workspaceId: string;
  role: string;
}

export class ProjectionCanvas extends WorkerEntrypoint<Env> {
  /**
   * Verify the session and resolve the tenant-scoped read context, mirroring
   * the fetch pipeline: identity → verified membership → workspace scope.
   * Fail-closed at every step.
   */
  private async resolveCanvasSession(bearerToken: string): Promise<CanvasSession | null> {
    const env = this.env;
    const principal = await resolveIdentityPrincipal(bearerToken, env).catch(() => null);
    if (!principal?.tenantId || principal.needsTenantSelection) return null;

    const sync = await ensureVerifiedTenantMembership(env, {
      tenantId: principal.tenantId,
      principalId: principal.userId,
      email: principal.email,
      roles: principal.roles,
    });
    if (!sync.ok) return null;

    const workspaceId = env.DB
      ? await findTenantPrimaryWorkspaceId(env.DB, principal.tenantId).catch(() => null)
      : null;
    if (!workspaceId) return null;

    return {
      tenantId: principal.tenantId,
      principalId: principal.userId,
      workspaceId,
      role: sync.skipped ? "member" : sync.role,
    };
  }

  /**
   * Workbench read query. Reads only — the caller passes a descriptor, this
   * boundary resolves identity/authority, then the ProjectionEngine's SQL
   * readers answer it. Never a free-text SQL string: the canvas vocabulary is
   * the query contract.
   */
  async query(input: ProjectionCanvasQuery): Promise<ProjectionCanvasResult> {
    if (!input || typeof input.bearerToken !== "string" || !input.bearerToken) {
      return result(401, { error: "CANVAS_SESSION_REQUIRED" });
    }
    const env = this.env;
    const session = await this.resolveCanvasSession(input.bearerToken);
    if (!session) {
      return result(403, { error: "CANVAS_SESSION_DENIED" });
    }
    const requestOrigin = input.requestOrigin ?? "";
    const headers = new Headers({ "content-type": "application/json" });
    if (input.correlationId) headers.set("x-correlation-id", input.correlationId);

    if (input.op === "projections") {
      const path = typeof input.path === "string" && input.path.startsWith("/") ? input.path : "/profile";
      const resolution = await resolveAuthenticatedProjectionContext(
        {
          tenantId: session.tenantId,
          workspaceId: session.workspaceId,
          principalId: session.principalId,
        },
        requestOrigin,
        projectionAuthorityPorts(env, requestOrigin, this.ctx)
      );
      if (resolution.status !== "ok") {
        return result(
          resolution.status === "forbidden" ? 403 : 503,
          {
            error:
              resolution.status === "forbidden"
                ? "PROJECTION_AUDIENCE_MISMATCH"
                : "PROJECTION_AUTHORITY_UNAVAILABLE",
          }
        );
      }
      const request = new Request(`${CANVAS_INTERNAL_ORIGIN}/api/v1/projections${path}`, {
        method: "GET",
        headers,
      });
      return jsonResult(await routeProjectionRequest(request, env, resolution.context));
    }

    if (input.op === "context") {
      const assertionSecret =
        typeof env.CONTEXT_FETCH_ASSERTION_SECRET === "object"
          ? await env.CONTEXT_FETCH_ASSERTION_SECRET.get()
          : env.CONTEXT_FETCH_ASSERTION_SECRET;
      const request = new Request(`${CANVAS_INTERNAL_ORIGIN}/api/v1/context:fetch`, {
        method: "POST",
        headers,
        body: JSON.stringify(input.body ?? {}),
      });
      const response = await routeContextFetchRequest(
        request,
        env.CONTEXT_FETCH,
        {
          tenantId: session.tenantId,
          principalId: session.principalId,
          sessionId: `one-access:${session.principalId}`,
          workspaceId: session.workspaceId,
          roles: [session.role],
          permissions: deriveContextPermissions(session.role),
        },
        assertionSecret,
        contextConfigPinFromEnv(env)
      );
      const enriched = await contextEmptyStateResponse(response, async () =>
        (await resolveWorkbenchState(env.DB, session.tenantId)).state
      );
      return jsonResult(enriched);
    }

    return result(400, { error: "CANVAS_QUERY_UNKNOWN_OP" });
  }
}
