import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";

import { GET as connect } from "./connect/route";
import { GET as callback } from "./callback/route";

const params = (provider: string) => ({ params: Promise.resolve({ provider }) });

describe("own-connection OAuth routes are retired (FI-02 / INV-38-7)", () => {
  it.each(["github", "slack", "hubspot", "notion", "google"])(
    "connect refuses %s with 410 and never redirects to the provider",
    async (provider) => {
      process.env.GITHUB_CLIENT_ID = "should-not-be-used";
      const res = await connect(
        new NextRequest(`https://app.spineworkspace.com/api/connectors/${provider}/connect`),
        params(provider)
      );
      expect(res.status).toBe(410);
      expect(res.headers.get("location")).toBeNull();
      const body = (await res.json()) as Record<string, unknown>;
      expect(body.error).toBe("own_connections_retired");
      expect(body.provider).toBe(provider);
    }
  );

  it("callback refuses code exchange with 410", async () => {
    const res = await callback(
      new NextRequest("https://app.spineworkspace.com/api/connectors/github/callback?code=abc&state=xyz"),
      params("github")
    );
    expect(res.status).toBe(410);
    expect(((await res.json()) as Record<string, unknown>).error).toBe("own_connections_retired");
  });
});
