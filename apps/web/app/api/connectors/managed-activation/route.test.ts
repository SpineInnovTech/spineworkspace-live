import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "./route";
import { resolveManagedActivation } from "@/lib/platform/managed-activation";

describe("managed activation", () => {
  it("reports this screen's activation limit without granting reuse", () => {
    const result = resolveManagedActivation({ provider: " Slack " });
    expect(result).toMatchObject({ state: "activation_required", provider: "slack" });
    expect(result).not.toHaveProperty("connectionRef");
    expect(result).not.toHaveProperty("authorization_url");
  });

  it.each([null, [], 42, "invalid"])("treats non-object input %j as an unspecified provider", async (input) => {
    const response = await POST(new NextRequest("https://app.spineworkspace.com/api/connectors/managed-activation", {
      method: "POST", body: JSON.stringify(input),
    }));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ state: "activation_required", provider: "unspecified" });
  });

  it("POST ignores a client-supplied consent URL", async () => {
    const response = await POST(
      new NextRequest("https://app.spineworkspace.com/api/connectors/managed-activation", {
        method: "POST",
        body: JSON.stringify({ provider: "slack", consentUrl: "https://evil.example/oauth", eligibleBindingRef: "managed:fake:slack" }),
      }),
    );
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.state).toBe("activation_required");
    expect(JSON.stringify(body)).not.toContain("evil.example");
    expect(body.authorization_url).toBeUndefined();
    expect(body.connectionRef).toBeUndefined();
  });
});
