import { parseContinuityConsoleEvidence } from "@spineworkspace/contracts";
import {
  CONSOLE_CODES,
  callPlatform,
  codeFailure,
  evidenceScope,
  openCodeStyleCall,
  platformReply,
} from "@/lib/server/platform-api";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (new URL(request.url).search) return codeFailure(request, 400, "invalid_continuity_request");
  try {
    const opened = await openCodeStyleCall(request, { ...CONSOLE_CODES, unavailable: "continuity_console_unavailable" });
    if (!opened.ok) return codeFailure(request, opened.failure.status, opened.failure.code);
    const { scope, scopeKey, connection } = opened.value;
    const response = await callPlatform(request, scope, connection, {
      method: "GET",
      path: "/api/v1/continuity-console",
      timeoutMs: 15_000,
      json: false,
    });
    if (!response.ok) {
      return codeFailure(request, [401, 403, 409].includes(response.status) ? response.status : 503, "continuity_console_unavailable");
    }
    const data = parseContinuityConsoleEvidence(await response.json(), evidenceScope(scope));
    return data ? platformReply(request, { scope: scopeKey, data }) : codeFailure(request, 503, "continuity_console_invalid_evidence");
  } catch {
    return codeFailure(request, 503, "continuity_console_unavailable");
  }
}
