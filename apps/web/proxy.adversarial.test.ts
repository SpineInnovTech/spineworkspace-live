import { canonicalProductPath } from "@spineworkspace/workbench-config";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { proxy } from "./proxy";
import {
  encodeOnboardingState,
  decodeOnboardingState,
} from "./lib/onboarding/server-state";

// Helper to base64url encode a string
function b64url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// Helper to craft a cookie with payload and raw signature
function craftCookie(payloadObj: unknown, signatureStr: string): string {
  const payloadB64 = b64url(typeof payloadObj === "string" ? payloadObj : JSON.stringify(payloadObj));
  return `${payloadB64}.${signatureStr}`;
}

describe("Adversarial Stress-Testing: Apps/Web Proxy & Onboarding Security", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  /* ========================================================================
   * 1. Adversarial Bypass Attempts Without Valid HMAC Cookie
   * ======================================================================== */
  describe("1. Cookie decoding and verification failure modes", () => {
    it("rejects empty cookie, whitespace, or single dot", async () => {
      expect(await decodeOnboardingState("")).toBeNull();
      expect(await decodeOnboardingState("   ")).toBeNull();
      expect(await decodeOnboardingState(".")).toBeNull();
      expect(await decodeOnboardingState("..")).toBeNull();
      expect(await decodeOnboardingState("...")).toBeNull();
    });

    it("rejects cookie missing signature delimiter", async () => {
      const payload = b64url(JSON.stringify({ v: 1, completed: true }));
      expect(await decodeOnboardingState(payload)).toBeNull();
    });

    it("rejects malformed base64url characters in payload or signature", async () => {
      expect(await decodeOnboardingState("invalid@@@characters.sig")).toBeNull();
      expect(await decodeOnboardingState("validpayload.sig@@@withinvalidchars")).toBeNull();
      expect(await decodeOnboardingState("%%%.%%%")).toBeNull();
    });

    it("rejects truncated or corrupted HMAC signatures", async () => {
      const validCookie = await encodeOnboardingState({
        completed: true,
        tenantId: "t-1",
        steps: {},
        profile: null,
      });
      const [payload, sig] = validCookie.split(".");

      // Truncated signature (1 char, half, 1 char short)
      expect(await decodeOnboardingState(`${payload}.${sig.slice(0, 1)}`)).toBeNull();
      expect(await decodeOnboardingState(`${payload}.${sig.slice(0, 16)}`)).toBeNull();
      expect(await decodeOnboardingState(`${payload}.${sig.slice(0, sig.length - 1)}`)).toBeNull();

      // Extended signature (appended byte)
      expect(await decodeOnboardingState(`${payload}.${sig}A`)).toBeNull();

      // Change a decoded byte. The last base64url character has unused bits;
      // changing A to B there can decode to the same valid signature.
      const corruptedSig = (sig[0] === "A" ? "B" : "A") + sig.slice(1);
      expect(await decodeOnboardingState(`${payload}.${corruptedSig}`)).toBeNull();
    });

    it("rejects cookie signed with wrong secret", async () => {
      // Sign with secret A
      process.env.IW_ONBOARDING_SECRET = "attacker-secret-key-123456789";
      const forgedCookie = await encodeOnboardingState({
        completed: true,
        tenantId: "t-attacker",
        steps: {},
        profile: null,
      });

      // Attempt to decode with canonical server secret
      process.env.IW_ONBOARDING_SECRET = "production-canonical-secret-987654321";
      expect(await decodeOnboardingState(forgedCookie)).toBeNull();
    });

    it("rejects signature transposition (signature from Payload A applied to Payload B)", async () => {
      const cookieA = await encodeOnboardingState({
        completed: true,
        tenantId: "tenant-A",
        steps: {},
        profile: null,
      });
      const cookieB = await encodeOnboardingState({
        completed: false,
        tenantId: "tenant-B",
        steps: {},
        profile: null,
      });

      const [payloadA, sigA] = cookieA.split(".");
      const [payloadB] = cookieB.split(".");

      // Attach signature A to payload B
      expect(await decodeOnboardingState(`${payloadB}.${sigA}`)).toBeNull();
      // Attach signature B to payload A
      const [, sigB] = cookieB.split(".");
      expect(await decodeOnboardingState(`${payloadA}.${sigB}`)).toBeNull();
    });

    it("rejects valid signature if payload decodes to invalid JSON or primitive", async () => {
      // Craft valid HMAC for non-JSON payload
      process.env.IW_ONBOARDING_SECRET = "test-secret";
      const key = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode("test-secret"),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"]
      );

      async function signAndFormat(data: string) {
        const payloadB64 = b64url(data);
        const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payloadB64));
        let binary = "";
        for (const b of new Uint8Array(sig)) binary += String.fromCharCode(b);
        const sigB64 = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
        return `${payloadB64}.${sigB64}`;
      }

      // 1. Broken JSON syntax
      expect(await decodeOnboardingState(await signAndFormat("{invalid: json"))).toBeNull();
      // 2. JSON number
      expect(await decodeOnboardingState(await signAndFormat("12345"))).toBeNull();
      // 3. JSON boolean
      expect(await decodeOnboardingState(await signAndFormat("true"))).toBeNull();
      // 4. JSON null
      expect(await decodeOnboardingState(await signAndFormat("null"))).toBeNull();
      // 5. JSON array
      expect(await decodeOnboardingState(await signAndFormat("[1, 2, 3]"))).toBeNull();
      // 6. JSON string
      expect(await decodeOnboardingState(await signAndFormat('"completed"'))).toBeNull();
    });

    it("rejects state with schema version mismatch (v !== 1)", async () => {
      process.env.IW_ONBOARDING_SECRET = "test-secret";
      const key = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode("test-secret"),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"]
      );

      async function signObject(obj: Record<string, unknown>) {
        const payloadB64 = b64url(JSON.stringify(obj));
        const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payloadB64));
        let binary = "";
        for (const b of new Uint8Array(sig)) binary += String.fromCharCode(b);
        const sigB64 = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
        return `${payloadB64}.${sigB64}`;
      }

      // v: 2 (future schema)
      expect(await decodeOnboardingState(await signObject({ v: 2, completed: true }))).toBeNull();
      // v: 0
      expect(await decodeOnboardingState(await signObject({ v: 0, completed: true }))).toBeNull();
      // missing v
      expect(await decodeOnboardingState(await signObject({ completed: true }))).toBeNull();
      // string v
      expect(await decodeOnboardingState(await signObject({ v: "1", completed: true }))).toBeNull();
    });

    it("safely handles large payloads and prototype pollution payloads without crash", async () => {
      const largeProfile: Record<string, string> = {};
      for (let i = 0; i < 500; i++) {
        largeProfile[`key_${i}`] = "x".repeat(100);
      }
      const largeCookie = await encodeOnboardingState({
        completed: true,
        tenantId: "t-large",
        steps: {},
        profile: largeProfile,
      });

      const decoded = await decodeOnboardingState(largeCookie);
      expect(decoded).not.toBeNull();
      expect(decoded?.completed).toBe(true);
      expect(decoded?.tenantId).toBe("t-large");

      // Prototype pollution attempt
      const protoCookie = craftCookie(
        { v: 1, completed: true, __proto__: { isAdmin: true } },
        "fake-sig"
      );
      expect(await decodeOnboardingState(protoCookie)).toBeNull();
    });

    it("preserves multi-byte UTF-8 Unicode characters cleanly without corruption", async () => {
      const unicodeProfile = {
        name: "José Ramón 李四 🚀",
        email: "josé@example.com",
        role: "Head of AI 🧠",
        department: "Operations & Développement",
      };
      const cookie = await encodeOnboardingState({
        completed: true,
        tenantId: "tenant-unicode",
        steps: {},
        profile: unicodeProfile,
      });

      const decoded = await decodeOnboardingState(cookie);
      expect(decoded).not.toBeNull();
      expect(decoded?.profile?.name).toBe("José Ramón 李四 🚀");
      expect(decoded?.profile?.role).toBe("Head of AI 🧠");
    });
  });

  /* ========================================================================
   * 2. Middleware Enforcement & Route Access Traversal
   * ======================================================================== */
  describe("2. Proxy middleware route protection and traversal resistance", () => {
    it("redirects unauthenticated access to deeply nested /workspace paths", async () => {
      const paths = [
        "/work/cs?query=1&two=2",
        "/work/sales",
        "/work/eng",
        "/workspace/approvals/proposal-42",
        "/workspace/settings/profile",
        "/twin",
        "/work",
      ];

      for (const p of paths) {
        const res = await proxy(
          new NextRequest(`https://app.spineworkspace.com${p}`, {
            headers: { host: "app.spineworkspace.com" },
          })
        );
        expect(res.status).toBe(307);
        expect(res.headers.get("location")).toBe(
          `https://app.spineworkspace.com/login?next=${encodeURIComponent(canonicalProductPath(p) ?? p)}`
        );
      }
    });

    it("properly resolves and guards dot-dot path traversal attempts", async () => {
      // In WHATWG URL resolution, /workspace/.. resolves to /
      const req1 = new NextRequest("https://app.spineworkspace.com/workspace/..", {
        headers: { host: "app.spineworkspace.com" },
      });
      // Root / is public, returns 200 next
      const res1 = await proxy(req1);
      expect(res1.headers.get("x-middleware-next")).toBe("1");

      // /workspace/../workspace resolves to /workspace, which IS guarded
      const req2 = new NextRequest("https://app.spineworkspace.com/workspace/../workspace", {
        headers: { host: "app.spineworkspace.com" },
      });
      const res2 = await proxy(req2);
      expect(res2.status).toBe(307);
      expect(res2.headers.get("location")).toBe(
        "https://app.spineworkspace.com/login?next=%2Fwork"
      );

      // Trailing slash /workspace/ IS guarded
      const req3 = new NextRequest("https://app.spineworkspace.com/workspace/", {
        headers: { host: "app.spineworkspace.com" },
      });
      const res3 = await proxy(req3);
      expect(res3.status).toBe(307);
    });

    it("exempts public root paths without redirecting", async () => {
      const publicPaths = ["/", "/onboarding", "/login", "/signup", "/docs", "/api/health"];
      for (const path of publicPaths) {
        const res = await proxy(
          new NextRequest(`https://app.spineworkspace.com${path}`, {
            headers: { host: "app.spineworkspace.com" },
          })
        );
        expect(res.status).not.toBe(307);
        expect(res.headers.get("x-middleware-next")).toBe("1");
      }
    });

    it("exempts static asset extensions even under /workspace", async () => {
      const staticAssets = [
        "/workspace/logo.png",
        "/workspace/favicon.ico",
        "/workspace/main.css",
        "/workspace/bundle.js",
        "/workspace/image.svg",
      ];
      for (const asset of staticAssets) {
        const res = await proxy(
          new NextRequest(`https://app.spineworkspace.com${asset}`, {
            headers: { host: "app.spineworkspace.com" },
          })
        );
        expect(res.headers.get("x-middleware-next")).toBe("1");
      }
    });

    it("fails closed on forged or incomplete onboarding cookies across all guarded prefixes", async () => {
      const prefixes = ["/home", "/inbox", "/app", "/platform"];
      for (const prefix of prefixes) {
        const res = await proxy(
          new NextRequest(`https://app.spineworkspace.com${prefix}/test`, {
            headers: {
              host: "app.spineworkspace.com",
              cookie: "iw_onboarding=forged.signature",
            },
          })
        );
        expect(res.status).toBe(307);
        expect(res.headers.get("location")).toContain("/login");
      }
    });

    it("evaluates double slash and non-guarded prefix variations", async () => {
      // /workspaces is not a guarded prefix (/workspace or /workspace/...)
      const resOther = await proxy(
        new NextRequest("https://app.spineworkspace.com/workspaces", {
          headers: { host: "app.spineworkspace.com" },
        })
      );
      // Does not redirect to onboarding because /workspaces != /workspace
      expect(resOther.headers.get("x-middleware-next")).toBe("1");

      // In NextRequest, URL pathname '//workspace'
      const reqDoubleSlash = new NextRequest("https://app.spineworkspace.com//workspace", {
        headers: { host: "app.spineworkspace.com" },
      });
      // Observe exact behavior of pathname for double slash
      expect(reqDoubleSlash.nextUrl.pathname).toBe("//workspace");
    });

    it("verifies POST /api/onboarding/state enforces boolean completed and sets signed cookie", async () => {
      const { POST } = await import("./app/api/onboarding/state/route");

      // 1. Attacker attempts to pass string completed: "true"
      const reqString = new NextRequest("https://app.spineworkspace.com/api/onboarding/state", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ completed: "true", tenantId: "t-string" }),
      });
      const resString = await POST(reqString);
      const jsonString = await resString.json();
      // Should NOT be true — defaults to false
      expect(jsonString.state.completed).toBe(false);

      // 2. Legitimate client passes boolean true
      const reqBool = new NextRequest("https://app.spineworkspace.com/api/onboarding/state", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ completed: true, tenantId: "t-valid" }),
      });
      const resBool = await POST(reqBool);
      const jsonBool = await resBool.json();
      expect(jsonBool.state.completed).toBe(true);

      // Extract set-cookie and verify with proxy
      const setCookie = resBool.headers.get("set-cookie") || "";
      const cookieMatch = setCookie.match(/iw_onboarding=([^;]+)/);
      expect(cookieMatch).not.toBeNull();
      const signedCookieValue = cookieMatch![1];

      // Wizard progress is not identity, even when the API signs it.
      const proxyReq = new NextRequest("https://app.spineworkspace.com/home", {
        headers: {
          host: "app.spineworkspace.com",
          cookie: `iw_onboarding=${signedCookieValue}`,
        },
      });
      const proxyRes = await proxy(proxyReq);
      expect(proxyRes.status).toBe(307);
      expect(proxyRes.headers.get("location")).toContain("/login");
    });
  });

  /* ========================================================================
   * 3. QA Bypass Isolation: Production vs Non-Production Security Gating
   * ======================================================================== */
  describe("3. Visual QA bypass security in Production vs Non-Production", () => {
    it("STRICTLY BLOCKS QA bypass attempts in production (NODE_ENV=production)", async () => {
      process.env.NODE_ENV = "production";

      // 1. Attacker sends x-workbench-qa: true header
      const reqHeader = new NextRequest("https://app.spineworkspace.com/home", {
        headers: {
          host: "app.spineworkspace.com",
          "x-workbench-qa": "true",
        },
      });
      const resHeader = await proxy(reqHeader);
      expect(resHeader.status).toBe(307);
      expect(resHeader.headers.get("location")).toContain("/login");

      // 2. Attacker sends iw_qa=true cookie
      const reqCookie = new NextRequest("https://app.spineworkspace.com/home", {
        headers: {
          host: "app.spineworkspace.com",
          cookie: "iw_qa=true",
        },
      });
      const resCookie = await proxy(reqCookie);
      expect(resCookie.status).toBe(307);
      expect(resCookie.headers.get("location")).toContain("/login");

      // 3. PLAYWRIGHT env in production
      process.env.PLAYWRIGHT = "true";
      const reqPlaywright = new NextRequest("https://app.spineworkspace.com/home", {
        headers: { host: "app.spineworkspace.com" },
      });
      const resPlaywright = await proxy(reqPlaywright);
      expect(resPlaywright.status).toBe(307);
    });

    it("allows QA bypass in non-production environments (test / development)", async () => {
      process.env.NODE_ENV = "test";

      const req = new NextRequest("https://app.spineworkspace.com/home", {
        headers: {
          host: "app.spineworkspace.com",
          "x-workbench-qa": "true",
        },
      });
      const res = await proxy(req);
      expect(res.status).toBe(200);
      expect(res.headers.get("x-middleware-next")).toBe("1");
      expect(res.headers.get("location")).toBeNull();
    });

    it("does not allow QA bypass via process.env.PLAYWRIGHT alone in non-production", async () => {
      process.env.NODE_ENV = "test";
      process.env.PLAYWRIGHT = "true";

      const req = new NextRequest("https://app.spineworkspace.com/home", {
        headers: { host: "app.spineworkspace.com" },
      });
      const res = await proxy(req);
      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toContain("/login");
    });
  });

  /* ========================================================================
   * 4. Session Gate & Production Defense-in-Depth
   * ======================================================================== */
  describe("4. Production session gate enforcement", () => {
    it("redirects completed onboarding to /login in production when no session credential exists", async () => {
      process.env.NODE_ENV = "production";

      const validCompletedCookie = await encodeOnboardingState({
        completed: true,
        tenantId: "tenant-prod",
        steps: {},
        profile: null,
      });

      // User completed onboarding, but has no iw_session or DS cookie
      const req = new NextRequest("https://app.spineworkspace.com/home", {
        headers: {
          host: "app.spineworkspace.com",
          cookie: `iw_onboarding=${validCompletedCookie}`,
        },
      });

      const res = await proxy(req);
      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toBe(
        "https://app.spineworkspace.com/login?next=%2Fhome"
      );
    });

    it("allows access in production when both valid onboarding AND session are present", async () => {
      process.env.NODE_ENV = "production";

      const validCompletedCookie = await encodeOnboardingState({
        completed: true,
        tenantId: "tenant-prod",
        steps: {},
        profile: null,
      });

      // Presenting both completed onboarding and iw_session
      const req = new NextRequest("https://app.spineworkspace.com/workspace/work/cs", {
        headers: {
          host: "app.spineworkspace.com",
          cookie: `iw_onboarding=${validCompletedCookie}; iw_session=session_token_123`,
        },
      });

      const res = await proxy(req);
      expect(res.status).toBe(200);
      expect(res.headers.get("x-middleware-rewrite")).toBe("https://app.spineworkspace.com/work/domains/customer-success/dashboard?projection=cs");
      expect(res.headers.get("location")).toBeNull();
    });

    it("allows access in production when both valid onboarding AND Descope DS cookie are present", async () => {
      process.env.NODE_ENV = "production";

      const validCompletedCookie = await encodeOnboardingState({
        completed: true,
        tenantId: "tenant-prod",
        steps: {},
        profile: null,
      });

      // Presenting completed onboarding and Descope session
      const req = new NextRequest("https://app.spineworkspace.com/workspace/work/sales", {
        headers: {
          host: "app.spineworkspace.com",
          cookie: `iw_onboarding=${validCompletedCookie}; DS=descope_session_xyz`,
        },
      });

      const res = await proxy(req);
      expect(res.status).toBe(200);
      expect(res.headers.get("x-middleware-rewrite")).toBe("https://app.spineworkspace.com/work/domains/sales/dashboard");
      expect(res.headers.get("location")).toBeNull();
    });
  });

  /* ========================================================================
   * 5. Reliable Unlock Without Redirect Loops
   * ======================================================================== */
  describe("5. Unlock reliability and loop prevention", () => {
    it("forwards a session for server verification without redirect loops", async () => {
      const validCookie = await encodeOnboardingState({
        completed: true,
        tenantId: "tenant-123",
        steps: {
          identity: { completed: true, skipped: false },
          organization: { completed: true, skipped: false },
        },
        profile: {
          name: "Alice Tester",
          email: "alice@test.com",
          role: "cs",
          department: "account-success",
        },
      });

      const req = new NextRequest("https://app.spineworkspace.com/home", {
        headers: {
          host: "app.spineworkspace.com",
          cookie: `iw_session=fixture-session; iw_onboarding=${validCookie}`,
        },
      });

      const res = await proxy(req);
      expect(res.status).toBe(200);
      expect(res.headers.get("x-middleware-next")).toBe("1");
      expect(res.headers.get("location")).toBeNull();
    });

    it("does not cause redirect loops when navigating to /onboarding directly", async () => {
      // Regardless of cookie presence, /onboarding must never redirect back to /onboarding or loop
      const reqNoCookie = new NextRequest("https://app.spineworkspace.com/onboarding", {
        headers: { host: "app.spineworkspace.com" },
      });
      const resNoCookie = await proxy(reqNoCookie);
      expect(resNoCookie.status).not.toBe(307);
      expect(resNoCookie.headers.get("x-middleware-next")).toBe("1");

      const validCookie = await encodeOnboardingState({
        completed: true,
        tenantId: "tenant-123",
        steps: {},
        profile: null,
      });
      const reqWithCookie = new NextRequest("https://app.spineworkspace.com/onboarding", {
        headers: {
          host: "app.spineworkspace.com",
          cookie: `iw_session=fixture-session; iw_onboarding=${validCookie}`,
        },
      });
      const resWithCookie = await proxy(reqWithCookie);
      expect(resWithCookie.status).not.toBe(307);
      expect(resWithCookie.headers.get("x-middleware-next")).toBe("1");
    });
  });
});
