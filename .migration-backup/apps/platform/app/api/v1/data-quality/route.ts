import { parseDataQualityEvidence } from "@spineworkspace/contracts";
import {
  CONSOLE_CODES,
  callPlatform,
  codeFailure,
  evidenceScope,
  openCodeStyleCall,
  platformReply,
} from "@/lib/server/platform-api";

export const dynamic = "force-dynamic";

/** The canonical workspace data-quality projection, relayed from the Pipeline through the Gateway. */
export async function GET(request: Request) {
  if (new URL(request.url).search) return codeFailure(request, 400, "invalid_data_quality_request");
  try {
    const opened = await openCodeStyleCall(request, { ...CONSOLE_CODES, unavailable: "data_quality_unavailable" });
    if (!opened.ok) return codeFailure(request, opened.failure.status, opened.failure.code);
    const { scope, scopeKey, connection } = opened.value;
    const response = await callPlatform(request, scope, connection, {
      method: "GET",
      path: "/api/v1/data-quality",
      timeoutMs: 15_000,
      json: false,
    });
    if (!response.ok) {
      return codeFailure(request, [401, 403, 409].includes(response.status) ? response.status : 503, "data_quality_unavailable");
    }
    const data = parseDataQualityEvidence(await response.json(), evidenceScope(scope));
    return data
      ? platformReply(request, { scope: scopeKey, data })
      : codeFailure(request, 503, "data_quality_invalid_evidence");
  } catch {
    return codeFailure(request, 503, "data_quality_unavailable");
  }
}
