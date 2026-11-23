import { parseOperatorReconciliation } from "@spineworkspace/contracts";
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
  if (new URL(request.url).search) return codeFailure(request, 400, "invalid_operator_request");
  try {
    const opened = await openCodeStyleCall(request, { ...CONSOLE_CODES, unavailable: "operator_reconciliation_unavailable" }, (scope) => scope.profile === "admin");
    if (!opened.ok) return codeFailure(request, opened.failure.status, opened.failure.code);
    const { scope, scopeKey, connection } = opened.value;
    const response = await callPlatform(request, scope, connection, {
      method: "GET",
      path: "/api/v1/control-reconciliation",
      timeoutMs: 25_000,
      json: false,
    });
    if (!response.ok) {
      return codeFailure(request, [401, 403, 409].includes(response.status) ? response.status : 503, "operator_reconciliation_unavailable");
    }
    const data = parseOperatorReconciliation(await response.json(), evidenceScope(scope));
    return data ? platformReply(request, { scope: scopeKey, data }) : codeFailure(request, 503, "operator_reconciliation_invalid_evidence");
  } catch {
    return codeFailure(request, 503, "operator_reconciliation_unavailable");
  }
}
