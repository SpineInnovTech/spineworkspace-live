import { ORGANIZATION_INSTALLATION_PATH, ORGANIZATION_INSTALLATION_PROVIDERS } from "@spineworkspace/contracts";
import {
  INSTALLATION_ACTIONS,
  INSTALLATION_ERROR_MESSAGES,
  isInstallationId,
  projectInstallation,
} from "@/lib/organization-installations";
import {
  callPlatform,
  openPlatformConnection,
  platformFailure,
  platformReply,
  rejectCrossOrigin,
  requirePlatformScope,
} from "@/lib/server/platform-api";

/**
 * Workspace organization installations (Vercel Connect app subjects).
 *
 * GET lists this workspace's installations. POST binds a provider, and
 * POST `/{id}/disable|enable|sync` changes one. The Gateway decides who may
 * do what from the verified session; this route only forwards the verified
 * scope and shows the Console a reduced, validated view.
 */
export const dynamic = "force-dynamic";

type Route = { params: Promise<{ segments?: string[] }> };

/** Only known Gateway codes reach the browser; anything else is reported generically. */
const refuse = (request: Request, code: string, status: number, fallback: string) => {
  const known = Object.hasOwn(INSTALLATION_ERROR_MESSAGES, code);
  return platformFailure(request, {
    status,
    error: known ? INSTALLATION_ERROR_MESSAGES[code] : fallback,
    code: known ? code : "unavailable",
  });
};
const invalid = { status: 400, error: "Invalid installation request.", code: "invalid_request" } as const;

async function forward(request: Request, route: Route) {
  const { segments = [] } = await route.params;
  const mutation = request.method === "POST";
  const item = segments.length === 2 && isInstallationId(segments[0]) &&
    (INSTALLATION_ACTIONS as readonly string[]).includes(segments[1]);
  if (segments.length > 0 && !(mutation && item)) return refuse(request, "not_found", 404, "Installation route not found.");
  if (new URL(request.url).search) {
    return platformFailure(request, { status: 400, error: "Invalid request.", code: "invalid_request" });
  }
  const crossOrigin = mutation ? rejectCrossOrigin(request) : null;
  if (crossOrigin) return platformFailure(request, crossOrigin);

  const scope = await requirePlatformScope(request, {
    signIn: "Sign in to manage organization installations.",
    changed: INSTALLATION_ERROR_MESSAGES.integration_workspace_changed,
  });
  if (!scope.ok) return platformFailure(request, scope.failure);

  let body: string | undefined;
  if (mutation && !item) {
    const text = await request.text();
    if (text.length > 256) return platformFailure(request, invalid);
    const input: unknown = (() => { try { return JSON.parse(text); } catch { return null; } })();
    const fields = input && typeof input === "object" && !Array.isArray(input) ? (input as Record<string, unknown>) : null;
    if (!fields || Object.keys(fields).length !== 1 || typeof fields.providerKey !== "string" ||
        !Object.hasOwn(ORGANIZATION_INSTALLATION_PROVIDERS, fields.providerKey)) {
      return platformFailure(request, invalid);
    }
    body = JSON.stringify({ providerKey: fields.providerKey });
  }

  const connection = await openPlatformConnection(request, {
    error: INSTALLATION_ERROR_MESSAGES.organization_installations_unavailable,
    code: "organization_installations_unavailable",
  });
  if (!connection.ok) return platformFailure(request, connection.failure);

  try {
    const response = await callPlatform(request, scope.value, connection.value, {
      method: mutation ? "POST" : "GET",
      path: `${ORGANIZATION_INSTALLATION_PATH}${item ? `/${segments[0]}/${segments[1]}` : ""}`,
      timeoutMs: 20_000,
      ...(body ? { body } : {}),
    });
    const result: unknown = await response.json().catch(() => null);
    const record = result && typeof result === "object" && !Array.isArray(result) ? (result as Record<string, unknown>) : null;
    if (!response.ok) {
      const code = typeof record?.error === "string" ? record.error : "";
      const status = [400, 401, 403, 404, 409, 503].includes(response.status) ? response.status : 502;
      return refuse(request, code, status, "The installation could not be changed for your current role and workspace.");
    }
    if (!record) throw new Error("invalid_result");
    if (!mutation) {
      if (!Array.isArray(record.installations) || record.installations.length > 20) throw new Error("invalid_result");
      return platformReply(request, {
        installations: record.installations.map((row) => projectInstallation(row, scope.value.userId)),
      });
    }
    return platformReply(request, { installation: projectInstallation(record.installation, scope.value.userId) }, response.status);
  } catch {
    return refuse(request, "organization_installations_unavailable", 502, "The installation service could not be reached.");
  }
}

export async function GET(request: Request, route: Route) {
  return forward(request, route);
}

export async function POST(request: Request, route: Route) {
  return forward(request, route);
}
