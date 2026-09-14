import app, { type Bindings as AppBindings } from "./index";

export interface Bindings extends AppBindings {
  /** Shared internal-service secret for direct internal HTTP calls. */
  SERVICE_SECRET?: string;
}

const CAPABILITY_REGISTRY_PREFIX = "/api/v1/capability-registry";

function isTrustedInternalRequest(request: Request, env: Bindings): boolean {
  // Cloudflare service bindings inject cf-worker. Direct internal callers may
  // instead use the shared service secret. Public callers satisfy neither.
  if (request.headers.get("cf-worker")) return true;
  const supplied = request.headers.get("x-service-secret");
  return Boolean(env.SERVICE_SECRET && supplied === env.SERVICE_SECRET);
}

export default {
  fetch(request: Request, env: Bindings): Promise<Response> | Response {
    const url = new URL(request.url);
    if (
      url.pathname.startsWith(CAPABILITY_REGISTRY_PREFIX) &&
      !isTrustedInternalRequest(request, env)
    ) {
      return Response.json({ error: "forbidden" }, { status: 403 });
    }

    return app.fetch(request, env);
  },
};
