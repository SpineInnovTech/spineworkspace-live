import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { DOMAIN_MAP } from "@spineworkspace/workbench-config";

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

  describe("canonical domain map (every host)", () => {
    const req = (h: string) => `x-middleware-request-${h}`;

    it.each(DOMAIN_MAP.filter((e) => e.class === "work").map((e) => [e.host, e.projectionId]))(
      "work host %s → projection hint %s + domain annotation",
      async (host, projectionId) => {
        const response = await proxy(requestFor(`${host}.spineworkspace.com`));
        expect(response.headers.get("x-middleware-rewrite")).toBeNull();
        expect(response.headers.get(req("x-iw-projection-hint"))).toBe(projectionId);
        expect(response.headers.get(req("x-spine-domain"))).toBe(projectionId);
        expect(response.headers.get(req("x-spine-domain-class"))).toBe("work");
      }
    );

    it.each(DOMAIN_MAP.filter((e) => e.class === "common").map((e) => [e.host]))(
      "common host %s → no projection hint, class common",
      async (host) => {
        const response = await proxy(requestFor(`${host}.spineworkspace.com`));
        expect(response.headers.get("x-middleware-rewrite")).toBeNull();
        expect(response.headers.get(req("x-iw-projection-hint"))).toBeNull();
        expect(response.headers.get(req("x-spine-domain"))).toBeNull();
        expect(response.headers.get(req("x-spine-domain-class"))).toBe("common");
      }
    );

    it.each(DOMAIN_MAP.filter((e) => e.class === "internal").map((e) => [e.host, e.projectionId]))(
      "internal host %s → class internal (the Gateway gates it to internal-company tenants)",
      async (host, projectionId) => {
        const response = await proxy(requestFor(`${host}.spineworkspace.com`));
        expect(response.headers.get("x-middleware-rewrite")).toBeNull();
        expect(response.headers.get(req("x-spine-domain-class"))).toBe("internal");
        expect(response.headers.get(req("x-spine-domain"))).toBe(projectionId ?? host);
      }
    );

    it("strips client-supplied domain annotations", async () => {
      const response = await proxy(
        new NextRequest("https://app.spineworkspace.com/", {
          headers: { host: "app.spineworkspace.com", "x-spine-domain": "legal", "x-spine-domain-class": "work" },
        })
      );
      expect(response.headers.get(req("x-spine-domain"))).toBeNull();
      expect(response.headers.get(req("x-spine-domain-class"))).toBeNull();
    });

    it("aliases hint the canonical projection (hr, bizops, product-engineering, cs)", async () => {
      for (const [host, id] of [["hr", "humanresources"], ["bizops", "operations"], ["product-engineering", "productengineering"], ["cs", "account-success"]]) {
        const response = await proxy(requestFor(`${host}.spineworkspace.com`));
        expect(response.headers.get(req("x-iw-projection-hint")), host).toBe(id);
      }
    });
  });
});
