import { describe, expect, it } from "vitest";

import { IntegrationManagementRegistryClient } from "../src/integration-management-client";

class FakeFetcher {
  readonly requests: Request[] = [];

  async fetch(input: Request | string | URL, init?: RequestInit): Promise<Response> {
    const request = input instanceof Request ? input : new Request(String(input), init);
    this.requests.push(request);
    const url = new URL(request.url);

    if (url.pathname.endsWith("/semantic/email.send")) {
      return Response.json({
        found: true,
        capability: {
          id: "email.send",
          domain: "communications",
          name: "Send email",
          description: "Send an email",
          inputSchema: { type: "object" },
        },
      });
    }

    return Response.json({ tools: [], routes: [], bindings: [] });
  }
}

describe("IntegrationManagementRegistryClient", () => {
  it("reads durable metadata through a Cloudflare service binding", async () => {
    const fetcher = new FakeFetcher();
    const client = new IntegrationManagementRegistryClient({
      fetcher,
      serviceSecret: "svc-secret",
    });

    const capability = await client.getSemantic("email.send");

    expect(capability?.id).toBe("email.send");
    expect(fetcher.requests).toHaveLength(1);
    expect(fetcher.requests[0].url).toBe(
      "http://integration-management/api/v1/capability-registry/semantic/email.send",
    );
    expect(fetcher.requests[0].headers.get("x-service-secret")).toBe("svc-secret");
  });
});
