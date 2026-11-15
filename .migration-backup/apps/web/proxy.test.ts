import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DOMAIN_MAP } from "@spineworkspace/workbench-config";

import { proxy } from "./proxy";
import { encodeOnboardingState } from "./lib/onboarding/server-state";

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
  afterEach(() => vi.unstubAllEnvs());
  it("admits only this Vercel deployment host and still guards workspace entry", async () => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("VERCEL_URL", "spine-review.vercel.app");
    const login = await proxy(new NextRequest("https://spine-review.vercel.app/login", { headers: { host: "spine-review.vercel.app" } }));
    expect(login.headers.get("x-middleware-rewrite")).toBeNull();
    const workspace = await proxy(new NextRequest("https://spine-review.vercel.app/workspace/my-work", { headers: { host: "spine-review.vercel.app" } }));
    expect(workspace.headers.get("location")).toContain("https://spine-review.vercel.app/login?next=");
    const foreign = await proxy(requestFor("other.vercel.app"));
    expect(foreign.headers.get("x-middleware-rewrite")).toBe("https://other.vercel.app/404-workspace");
  });
  it("overwrites a browser-supplied request path with the actual URL", async () => {
    const validOnboarding = await encodeOnboardingState({
      completed: true,
      tenantId: "tenant-demo",
      steps: {},
      profile: null,
    });
    const response = await proxy(new NextRequest("https://app.spineworkspace.com/workspace/settings?section=membership", {
      headers: {
        host: "app.spineworkspace.com",
        cookie: `iw_session=fixture; iw_onboarding=${validOnboarding}`,
        "x-iw-request-path": "/admin",
      },
    }));
    expect(response.headers.get("x-middleware-request-x-iw-request-path")).toBe("/workspace/settings?section=membership");
  });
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

    it("aliases hint the canonical projection (hr, bizops, product-engineering, cs, eng)", async () => {
      for (const [host, id] of [["hr", "humanresources"], ["bizops", "operations"], ["product-engineering", "productengineering"], ["cs", "account-success"], ["eng", "productengineering"]]) {
        const response = await proxy(requestFor(`${host}.spineworkspace.com`));
        expect(response.headers.get(req("x-iw-projection-hint")), host).toBe(id);
      }
    });

    it("tags test-lane hosts (<host>.test.spineworkspace.com) and mirrors the tag on the response", async () => {
      const work = await proxy(requestFor("account-success.test.spineworkspace.com"));
      expect(work.headers.get("x-middleware-rewrite")).toBeNull();
      expect(work.headers.get(req("x-spine-domain"))).toBe("account-success");
      expect(work.headers.get("x-spine-domain")).toBe("account-success");
      expect(work.headers.get("x-spine-domain-class")).toBe("work");

      const alias = await proxy(requestFor("service.test.spineworkspace.com"));
      expect(alias.headers.get("x-spine-domain")).toBe("service");

      const common = await proxy(requestFor("onboarding.test.spineworkspace.com"));
      expect(common.headers.get("x-middleware-rewrite")).toBeNull();
      expect(common.headers.get("x-spine-domain")).toBeNull();
      expect(common.headers.get("x-spine-domain-class")).toBe("common");

      const unknown = await proxy(requestFor("anything.test.spineworkspace.com"));
      expect(unknown.headers.get("x-middleware-rewrite")).toContain("/404-workspace");
    });
  });
});

describe("workspace entry onboarding gate", () => {
  it("rejects unauthenticated access to /workspace with 307 redirect to /login", async () => {
    const response = await proxy(
      new NextRequest("https://app.spineworkspace.com/workspace", {
        headers: { host: "app.spineworkspace.com" },
      })
    );
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "https://app.spineworkspace.com/login?next=%2Fworkspace"
    );
  });

  it.each(["/inbox", "/app", "/platform"])(
    "rejects unauthenticated access to %s with 307 redirect to /login",
    async (path) => {
      const response = await proxy(
        new NextRequest(`https://app.spineworkspace.com${path}`, {
          headers: { host: "app.spineworkspace.com" },
        })
      );
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(
        `https://app.spineworkspace.com/login?next=${encodeURIComponent(path)}`
      );
    }
  );

  it("rejects authenticated access when iw_onboarding cookie signature is forged or invalid", async () => {
    const response = await proxy(
      new NextRequest("https://app.spineworkspace.com/workspace/work/cs", {
        headers: {
          host: "app.spineworkspace.com",
          cookie: "iw_session=test-session; iw_onboarding=invalid-payload.fake-sig",
        },
      })
    );
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "https://app.spineworkspace.com/onboarding?next=%2Fworkspace%2Fwork%2Fcs"
    );
  });

  it("rejects authenticated access when iw_onboarding is partially complete (completed: false)", async () => {
    const incompleteCookie = await encodeOnboardingState({
      completed: false,
      tenantId: "tenant-demo",
      steps: { identity: { completed: true, skipped: false } },
      profile: null,
    });
    const response = await proxy(
      new NextRequest("https://app.spineworkspace.com/workspace/work/cs", {
        headers: {
          host: "app.spineworkspace.com",
          cookie: `iw_session=test-session; iw_onboarding=${incompleteCookie}`,
        },
      })
    );
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "https://app.spineworkspace.com/onboarding?next=%2Fworkspace%2Fwork%2Fcs"
    );
  });

  it("unlocks /workspace routes without redirect loops when valid signed iw_onboarding cookie has completed: true", async () => {
    const completedCookie = await encodeOnboardingState({
      completed: true,
      tenantId: "tenant-demo",
      steps: {
        identity: { completed: true, skipped: false },
        organization: { completed: true, skipped: false },
      },
      profile: {
        name: "Test User",
        email: "test@spineworkspace.com",
        role: "cs-manager",
        department: "account-success",
        industry: "saas",
      },
    });
    const response = await proxy(
      new NextRequest("https://app.spineworkspace.com/workspace/work/cs", {
        headers: {
          host: "app.spineworkspace.com",
          cookie: `iw_session=test-session; iw_onboarding=${completedCookie}`,
        },
      })
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.headers.get("location")).toBeNull();
  });

  it("bypasses onboarding gate when x-workbench-qa header is present", async () => {
    const response = await proxy(
      new NextRequest("https://app.spineworkspace.com/workspace/work/cs", {
        headers: {
          host: "app.spineworkspace.com",
          "x-workbench-qa": "true",
        },
      })
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.headers.get("location")).toBeNull();
  });

  it("bypasses onboarding gate when iw_qa cookie is present", async () => {
    const response = await proxy(
      new NextRequest("https://app.spineworkspace.com/workspace/work/cs", {
        headers: {
          host: "app.spineworkspace.com",
          cookie: "iw_qa=true",
        },
      })
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.headers.get("location")).toBeNull();
  });

  it("allows guarded workspace when session exists and strict onboarding is false", async () => {
    const prevNeonAuthUrl = process.env.NEXT_PUBLIC_NEON_AUTH_URL;
    const prevStrict = process.env.IW_WORK_ENTRY_STRICT_ONBOARDING;
    process.env.NEXT_PUBLIC_NEON_AUTH_URL = "https://auth.test.spineworkspace.com/neondb/auth";
    process.env.IW_WORK_ENTRY_STRICT_ONBOARDING = "false";

    const response = await proxy(
      new NextRequest("https://app.spineworkspace.com/workspace/work/tickets", {
        headers: {
          host: "app.spineworkspace.com",
          cookie: "iw_session=dev-session",
        },
      })
    );

    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.headers.get("location")).toBeNull();

    if (prevNeonAuthUrl === undefined) delete process.env.NEXT_PUBLIC_NEON_AUTH_URL;
    else process.env.NEXT_PUBLIC_NEON_AUTH_URL = prevNeonAuthUrl;
    if (prevStrict === undefined) delete process.env.IW_WORK_ENTRY_STRICT_ONBOARDING;
    else process.env.IW_WORK_ENTRY_STRICT_ONBOARDING = prevStrict;
  });
});

it("lets a verified profile enter while organization setup remains pending",async()=>{
  const progress=await encodeOnboardingState({tenantId:"org",principalId:"principal",profileReady:true,completed:false,steps:{organization:{completed:false,skipped:false}},profile:{role:"sales-rep"}});
  const response=await proxy(new NextRequest("https://app.spineworkspace.com/workspace/work/sales/dashboard",{headers:{host:"app.spineworkspace.com",cookie:`iw_session=fixture; iw_onboarding=${progress}`}}));
  expect(response.headers.get("x-middleware-next")).toBe("1");expect(response.headers.get("location")).toBeNull();
});

describe("Vercel Services public redirects", () => {
  afterEach(() => vi.unstubAllEnvs());
  it.each([false, true])("keeps the public origin and requested path for an internally rewritten request (session=%s)", async (hasSession) => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("NODE_ENV", "production");
    const response = await proxy(new NextRequest("http://[::1]:51234/workspace/my-work?view=accounts", {
      headers: { host: "[::1]:51234", "x-forwarded-host": "app.spineworkspace.com", "x-forwarded-proto": "https", ...(hasSession ? { cookie: "iw_session=fixture" } : {}) },
    }));
    const target = new URL(response.headers.get("location")!);
    expect(target.origin).toBe("https://app.spineworkspace.com");
    expect(target.pathname).toBe(hasSession ? "/onboarding" : "/login");
    expect(target.searchParams.get("next")).toBe("/workspace/my-work?view=accounts");
  });

  it("preserves HTTP loopback only for the local Vercel development origin", async () => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_NEON_AUTH_URL", "https://identity.example.test/auth");
    const response = await proxy(new NextRequest("http://[::1]:51234/workspace/my-work", {
      headers: { host: "[::1]:51234", "x-forwarded-host": "localhost:3000", "x-forwarded-proto": "http" },
    }));
    expect(response.headers.get("location")).toBe("http://localhost:3000/login?next=%2Fworkspace%2Fmy-work");
  });

  it.each(["http", "https,http", "javascript"])("never redirects using unsafe forwarded scheme %s", async (proto) => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("NODE_ENV", "production");
    const response = await proxy(new NextRequest("http://[::1]:51234/workspace/my-work", {
      headers: { host: "[::1]:51234", "x-forwarded-host": "app.spineworkspace.com", "x-forwarded-proto": proto },
    }));
    expect(response.status).toBe(403);
    expect(response.headers.get("location")).toBeNull();
  });
});

it("keeps invitation entry private and prevents referrer propagation", async () => {
  const response=await proxy(new NextRequest("https://app.spineworkspace.com/invitations/accept?token=legacy-fixture",{headers:{host:"app.spineworkspace.com"}}));
  expect(response.headers.get("referrer-policy")).toBe("no-referrer");
  expect(response.headers.get("cache-control")).toBe("private, no-store");
});
