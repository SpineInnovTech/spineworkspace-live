/** Gateway transport double for BFF route tests; onboarding is never authority. */
import { vi } from "vitest";

export function installActorGatewayDouble(fetchMock: ReturnType<typeof vi.fn>) {
  vi.stubGlobal("fetch", (input: string | Request, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input.url;
    if (url.endsWith("/api/v1/workbench/actor")) {
      const authorization = new Headers(init?.headers).get("authorization") || "";
      const role = authorization.endsWith("Member") ? "Member" : "Manager";
      return Promise.resolve(new Response(JSON.stringify({
        actor_id: "usr_test@example.com", actor_type: "human", tenant_id: "tenant_test",
        workspace_id: "tenant_test", roles: [role],
      })));
    }
    return fetchMock(input, init);
  });
}
