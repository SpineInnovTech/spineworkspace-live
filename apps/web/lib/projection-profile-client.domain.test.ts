import { describe, expect, it } from "vitest";

import { ProjectionDomainDeniedError, createProjectionProfileClient } from "./projection-profile-client";

describe("projection profile client — domain denial", () => {
  it("surfaces DOMAIN_NOT_PERMITTED as a typed error (no context to read)", async () => {
    const fetcher = (async () =>
      new Response(JSON.stringify({ error: "DOMAIN_NOT_PERMITTED" }), { status: 403 })) as unknown as typeof fetch;
    const client = createProjectionProfileClient("https://gateway.test", fetcher);
    await expect(client.getProfile("dashboard", "technical-account-success")).rejects.toBeInstanceOf(
      ProjectionDomainDeniedError
    );
  });

  it("other failures stay generic", async () => {
    const fetcher = (async () => new Response(JSON.stringify({ error: "x" }), { status: 500 })) as unknown as typeof fetch;
    const client = createProjectionProfileClient("https://gateway.test", fetcher);
    await expect(client.getProfile("dashboard")).rejects.toThrow("Projection profile is unavailable");
  });
});
