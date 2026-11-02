import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "./route";
import { resolveManagedActivation } from "@/lib/platform/managed-activation";

describe("managed activation", () => {
  it("reuses an eligible managed binding and does not invent a consent URL", () => {
    const result = resolveManagedActivation({
      provider: "Slack",
      eligibleBindingRef: "managed:pipedream:slack",
      consentUrl: "https://evil.example/oauth",
    });
    expect(result).toEqual({
      state: "reuse",
      provider: "slack",
      connectionRef: "managed:pipedream:slack",
    });
    expect(result).not.toHaveProperty("authorization_url");
  });

  it("returns activation_required when no consent path is configured", () => {
    const result = resolveManagedActivation({
      provider: "hubspot",
      consentUrl: "https://evil.example/oauth",
    });
    expect(result.state).toBe("activation_required");
    expect(JSON.stringify(result)).not.toContain("evil.example");
    expect(result).not.toHaveProperty("authorization_url");
  });

  it("POST ignores a client-supplied consent URL", async () => {
    const response = await POST(
      new NextRequest("https://app.spineworkspace.com/api/connectors/managed-activation", {
        method: "POST",
        body: JSON.stringify({ provider: "slack", consentUrl: "https://evil.example/oauth" }),
      }),
    );
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.state).toBe("activation_required");
    expect(JSON.stringify(body)).not.toContain("evil.example");
    expect(body.authorization_url).toBeUndefined();
  });
});
