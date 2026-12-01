/**
 * Onboarding Spine schema application (ADR-2026-11-02-01).
 *
 *   POST /api/v1/onboarding/schema   { schema }  → apply a validated, versioned schema
 *   GET  /api/v1/onboarding/schema               → current validated schema for the workspace
 *
 * Tenant and actor come from the Gateway-verified session; the workspace is the
 * tenant's primary workspace. The request body never selects scope.
 */

export interface OnboardingSchemaDeps {
  schemaAi?: Fetcher;
  internalToken?: string;
  resolveWorkspaceId: (tenantId: string) => Promise<string>;
}

export interface OnboardingSchemaScope {
  tenantId: string | null;
  actorId: string;
}

function respond(body: unknown, status: number, corsOrigin: string): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", "Access-Control-Allow-Origin": corsOrigin },
  });
}

export async function handleOnboardingSchema(
  request: Request,
  scope: OnboardingSchemaScope,
  deps: OnboardingSchemaDeps,
  corsOrigin: string
): Promise<Response> {
  if (request.method !== "GET" && request.method !== "POST") {
    return respond({ error: "method_not_allowed" }, 405, corsOrigin);
  }
  if (!scope.tenantId) return respond({ error: "tenant_required" }, 409, corsOrigin);
  if (!deps.schemaAi || !deps.internalToken) {
    return respond({ error: "schema_service_unavailable", retryable: true }, 503, corsOrigin);
  }

  let workspaceId: string;
  try {
    workspaceId = await deps.resolveWorkspaceId(scope.tenantId);
  } catch {
    return respond({ error: "workspace_unavailable", retryable: true }, 503, corsOrigin);
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "x-iw-internal-token": deps.internalToken,
    "x-iw-tenant-id": scope.tenantId,
    "x-iw-workspace-id": workspaceId,
    "x-iw-actor-id": scope.actorId,
  };

  let upstream: Response;
  try {
    if (request.method === "GET") {
      const reqUrl = new URL(request.url);
      const provision = reqUrl.searchParams.get("provision");
      const targetUrl =
        provision === "base"
          ? "https://schema-ai/schema/versions/current?provision=base"
          : "https://schema-ai/schema/versions/current";
      upstream = await deps.schemaAi.fetch(targetUrl, {
        method: "GET",
        headers,
      });
    } else {
      const body = (await request.json().catch(() => null)) as {
        action?: string;
        schema?: unknown;
        propagation?: unknown;
      } | null;
      if (body?.action === "bootstrap") {
        upstream = await deps.schemaAi.fetch("https://schema-ai/schema/versions/bootstrap", {
          method: "POST",
          headers,
          body: JSON.stringify({}),
        });
      } else if (body?.action === "propagate") {
        upstream = await deps.schemaAi.fetch("https://schema-ai/schema/versions/propagate", {
          method: "POST",
          headers,
          body: JSON.stringify({ propagation: body.propagation }),
        });
      } else {
        upstream = await deps.schemaAi.fetch("https://schema-ai/schema/versions/apply", {
          method: "POST",
          headers,
          body: JSON.stringify({ schema: body?.schema }),
        });
      }
    }
  } catch {
    return respond({ error: "schema_service_unavailable", retryable: true }, 503, corsOrigin);
  }

  const payload = await upstream.json().catch(() => null);
  if (upstream.status === 403) {
    // Internal token mismatch is a deployment misconfiguration, not a user error.
    return respond({ error: "schema_service_misconfigured" }, 502, corsOrigin);
  }
  return respond(payload ?? { error: `schema_service_${upstream.status}` }, upstream.status, corsOrigin);
}
