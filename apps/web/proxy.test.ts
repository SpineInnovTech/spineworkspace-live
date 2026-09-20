import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { proxy } from "./proxy";

const sharedHosts = [
  "www.spineworkspace.com",
  "auth.spineworkspace.com",
  "connector.spineworkspace.com",
  "marketplace.spineworkspace.com",
  "platform.spineworkspace.com",
  "mcp.spineworkspace.com",
  "admin.spineworkspace.com",
];

function requestFor(hostname: string) {
  return new NextRequest(`https://${hostname}/`, { headers: { host: hostname } });
}

describe("SpineWorkspace edge topology", () => {
  it.each(sharedHosts)(
    "recognizes shared owner %s without a workspace rewrite",
    async (hostname) => {
      const response = await proxy(requestFor(hostname));

      expect(response.headers.get("x-middleware-next")).toBe("1");
      expect(response.headers.get("x-middleware-rewrite")).toBeNull();
    }
  );

  it("fails closed for an unknown subdomain", async () => {
    const response = await proxy(requestFor("unknown.spineworkspace.com"));

    expect(response.headers.get("x-middleware-rewrite")).toBe(
      "https://unknown.spineworkspace.com/404-workspace"
    );
  });

  it.each([
    "sales.spineworkspace.com.attacker.example",
    "mcp.attacker.example",
    "sales.example.com",
  ])("fails closed for suffix-confused or wrong-domain host %s", async (hostname) => {
    const response = await proxy(requestFor(hostname));

    expect(response.headers.get("x-middleware-rewrite")).toBe(`https://${hostname}/404-workspace`);
    expect(response.headers.get("x-middleware-request-x-projection-id")).toBeNull();
  });

  it("sets a projection hint only for an exact operational hostname", async () => {
    const response = await proxy(requestFor("sales.spineworkspace.com"));

    expect(response.headers.get("x-middleware-rewrite")).toBeNull();
    expect(response.headers.get("x-middleware-request-x-projection-id")).toBe("sales");
  });
});
