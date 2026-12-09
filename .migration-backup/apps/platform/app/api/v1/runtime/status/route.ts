import { parseAgentRuntimeStatus } from "@spineworkspace/contracts";
import {
  CONSOLE_CODES,
  callPlatform,
  codeFailure,
  openCodeStyleCall,
  platformReply,
} from "@/lib/server/platform-api";

export const dynamic = "force-dynamic";

/**
 * The Agent Runtime's own health read, relayed from the Gateway.
 *
 * The Gateway verifies the session and asks `iw-agent-runtime` /health itself; this route holds no
 * runtime state and never invents one when the read fails.
 */
export async function GET(request: Request) {
  if (new URL(request.url).search) return codeFailure(request, 400, "invalid_runtime_request");
  try {
    const opened = await openCodeStyleCall(request, { ...CONSOLE_CODES, unavailable: "agent_runtime_unavailable" });
    if (!opened.ok) return codeFailure(request, opened.failure.status, opened.failure.code);
    const { scope, scopeKey, connection } = opened.value;
    const response = await callPlatform(request, scope, connection, {
      method: "GET",
      path: "/api/v1/runtime/status",
      timeoutMs: 12_000,
      json: false,
    });
    if (!response.ok) {
      return codeFailure(request, [401, 403, 409].includes(response.status) ? response.status : 503, "agent_runtime_unavailable");
    }
    const data = parseAgentRuntimeStatus(await response.json());
    return data
      ? platformReply(request, { scope: scopeKey, data })
      : codeFailure(request, 503, "agent_runtime_invalid_evidence");
  } catch {
    return codeFailure(request, 503, "agent_runtime_unavailable");
  }
}
