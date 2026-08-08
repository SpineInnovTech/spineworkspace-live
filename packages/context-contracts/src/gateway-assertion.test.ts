import { describe, expect, it } from "vitest";

import {
  digestContextRequestBody,
  signContextGatewayAssertion,
  verifyContextGatewayAssertion,
  type ContextGatewayAssertionClaim,
} from "./gateway-assertion.js";

describe("context-specific Gateway assertion", () => {
  it("authenticates the exact method, path, body digest, and derived authority", async () => {
    const claim: ContextGatewayAssertionClaim = {
      version: "context-gateway.v1",
      nonce: "nonce-1",
      issuedAt: 1_786_229_600,
      expiresAt: 1_786_229_630,
      method: "POST",
      path: "/v1/tenants/tenant-a/context:fetch",
      bodyDigest: await digestContextRequestBody('{"selection":"account-a"}'),
      tenantId: "tenant-a",
      principalId: "principal-a",
      sessionId: "session-a",
      workspaceId: "workspace-a",
      roles: ["member"],
      permissions: ["context:read"],
    };

    const assertion = await signContextGatewayAssertion("context-only-secret", claim);

    await expect(verifyContextGatewayAssertion("context-only-secret", assertion)).resolves.toEqual(
      claim
    );
  });

  it("rejects authentication material changed after signing", async () => {
    const assertion = await signContextGatewayAssertion("context-only-secret", {
      version: "context-gateway.v1",
      nonce: "nonce-1",
      issuedAt: 1_786_229_600,
      expiresAt: 1_786_229_630,
      method: "POST",
      path: "/v1/tenants/tenant-a/context:fetch",
      bodyDigest: await digestContextRequestBody("{}"),
      tenantId: "tenant-a",
      principalId: "principal-a",
      sessionId: "session-a",
      roles: ["member"],
      permissions: ["context:read"],
    });
    const [payload, signature] = assertion.split(".");
    const changedSignature = `${signature.slice(0, -1)}${signature.endsWith("A") ? "B" : "A"}`;

    await expect(
      verifyContextGatewayAssertion("context-only-secret", `${payload}.${changedSignature}`)
    ).resolves.toBeNull();
  });
});
