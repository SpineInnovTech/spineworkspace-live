import { PERSONAL_HUBSPOT_COMPANY_GRANTS_PATH } from "@spineworkspace/contracts";
import {
  callPlatform,
  openPlatformConnection,
  platformFailure,
  platformReply,
  rejectCrossOrigin,
  requirePlatformScope,
} from "@/lib/server/platform-api";

export const dynamic = "force-dynamic";

type Route = { params: Promise<{ segments?: string[] }> };

async function forward(request: Request, route: Route) {
  const { segments = [] } = await route.params;
  const suffix = segments.join("/");
  const url = new URL(request.url);
  const starting = request.method === "POST";
  const action = starting ? "intake|revoke|prepare|approve" : "resume|status";
  if (suffix && !new RegExp(`^[a-f0-9-]{36}/(${action})$`).test(suffix)) {
    return platformFailure(request, { status: 404, error: "Company grant route not found.", code: "not_found" });
  }
  const crossOrigin = starting ? rejectCrossOrigin(request) : null;
  if (crossOrigin) return platformFailure(request, crossOrigin);

  const scope = await requirePlatformScope(request, { signIn: "Sign in to manage your HubSpot company grants." });
  if (!scope.ok) return platformFailure(request, scope.failure);
  const connection = await openPlatformConnection(request, {
    error: "HubSpot company grants are unavailable.",
    code: "hubspot_company_grants_unavailable",
  });
  if (!connection.ok) return platformFailure(request, connection.failure);

  try {
    const body = starting ? await request.text() : undefined;
    if (body && body.length > 4096) {
      return platformFailure(request, { status: 400, error: "Company grant request is too large.", code: "request_too_large" });
    }
    const response = await callPlatform(request, scope.value, connection.value, {
      method: starting ? "POST" : "GET",
      path: `${PERSONAL_HUBSPOT_COMPANY_GRANTS_PATH}${suffix ? "/" + suffix : ""}${url.search}`,
      timeoutMs: 28_000,
      ...(body !== undefined ? { body } : {}),
    });
    // The Gateway owns this contract's shape, including its error codes.
    return platformReply(request, await response.json(), response.status);
  } catch {
    return platformFailure(request, {
      status: 502,
      error: "The HubSpot company service could not be reached.",
      code: "hubspot_company_grants_unreachable",
    });
  }
}

export async function GET(request: Request, route: Route) {
  return forward(request, route);
}

export async function POST(request: Request, route: Route) {
  return forward(request, route);
}
