import "server-only";
import { parseGovernanceConsoleEvidence, type GovernanceConsoleView } from "@spineworkspace/contracts";
import type { GovernanceConsoleRead } from "@/lib/governance-console";
import type { Viewer } from "@/lib/server/viewer";
import { gatewayBase } from "@/lib/server/board/upstream";
import { getGatewaySessionCredential } from "@/lib/server/session";

export async function readGovernanceConsole(viewer: Viewer, view: GovernanceConsoleView): Promise<GovernanceConsoleRead> {
  if (viewer.via !== "session" || !viewer.workspaceId || viewer.profile === "guest" || view !== "activity" && viewer.profile !== "admin") return { state: "denied" };
  const base = gatewayBase() || process.env.GATEWAY_URL?.trim().replace(/\/+$/, "");
  if (!base) return { state: "unbound" };
  try {
    const credential = await getGatewaySessionCredential();
    if (!credential) return { state: "denied" };
    const response = await fetch(`${base}/api/v1/governance-console/${view}`, { headers: {
      authorization: `Bearer ${credential}`, "x-tenant-id": viewer.tenantId, "x-expected-workspace-id": viewer.workspaceId,
    }, cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(15_000) });
    if (response.status === 401 || response.status === 403) return { state: "denied" };
    if (!response.ok) return { state: "unavailable" };
    const data = parseGovernanceConsoleEvidence(await response.json(), { tenantId: viewer.tenantId, workspaceId: viewer.workspaceId, principalId: viewer.userId }, view);
    return data ? { state: "ready", data } : { state: "unavailable" };
  } catch { return { state: "unavailable" }; }
}
