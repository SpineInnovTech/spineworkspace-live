import { parseAgentRegistry } from "@spineworkspace/contracts";
import {
  CONSOLE_CODES,
  callPlatform,
  codeFailure,
  openCodeStyleCall,
  platformReply,
} from "@/lib/server/platform-api";

export const dynamic = "force-dynamic";

/**
 * Registered agent definitions from the intelligence runtime, relayed by the Gateway.
 * Definitions only; live runs are read in Agent Executions and runtime health in Agent Runtime.
 */
export async function GET(request: Request) {
  if (new URL(request.url).search) return codeFailure(request, 400, "invalid_agent_registry_request");
  try {
    const opened = await openCodeStyleCall(request, { ...CONSOLE_CODES, unavailable: "agent_registry_unavailable" });
    if (!opened.ok) return codeFailure(request, opened.failure.status, opened.failure.code);
    const { scope, scopeKey, connection } = opened.value;
    const response = await callPlatform(request, scope, connection, {
      method: "GET",
      path: "/api/v1/agent-registry",
      timeoutMs: 12_000,
      json: false,
    });
    if (!response.ok) {
      return codeFailure(request, [401, 403, 409].includes(response.status) ? response.status : 503, "agent_registry_unavailable");
    }
    const data = parseAgentRegistry(await response.json());
    return data
      ? platformReply(request, { scope: scopeKey, data })
      : codeFailure(request, 503, "agent_registry_invalid_evidence");
  } catch {
    return codeFailure(request, 503, "agent_registry_unavailable");
  }
}
