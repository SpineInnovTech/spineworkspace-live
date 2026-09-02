import { describe, expect, it } from "vitest";

import { applyCorsHeaders, configuredOrigins, corsHeadersFor, resolveAllowedOrigin } from "./cors";

const env = { ALLOWED_ORIGINS: "https://app.integratewise.ai,https://admin.integratewise.ai" };

describe("configuredOrigins", () => {
  it("normalizes configured entries to exact origins", () => {
    expect([...configuredOrigins("https://app.integratewise.ai/")]).toEqual([
      "https://app.integratewise.ai",
    ]);
  });

  it("ignores wildcards and malformed configuration rather than widening policy", () => {
    expect([...configuredOrigins("*")]).toEqual([]);
    expect([...configuredOrigins("https://*.integratewise.ai")]).toEqual([]);
    expect([...configuredOrigins("not-a-url, ,https://ok.integratewise.ai")]).toEqual([
      "https://ok.integratewise.ai",
    ]);
  });
});

describe("resolveAllowedOrigin", () => {
  it("admits explicitly configured origins", () => {
    expect(resolveAllowedOrigin("https://app.integratewise.ai", env)).toBe(
      "https://app.integratewise.ai"
    );
  });

  it("admits https projection entry hosts by grammar", () => {
    expect(resolveAllowedOrigin("https://sales.integratewise.ai", env)).toBe(
      "https://sales.integratewise.ai"
    );
    expect(resolveAllowedOrigin("https://acme--sales.integratewise.ai", env)).toBe(
      "https://acme--sales.integratewise.ai"
    );
  });

  it("fails closed instead of falling back to the first configured origin", () => {
    expect(resolveAllowedOrigin("https://evil.example", env)).toBeNull();
    expect(resolveAllowedOrigin("https://sales.evil.example", env)).toBeNull();
    expect(resolveAllowedOrigin(null, env)).toBeNull();
    expect(resolveAllowedOrigin("", env)).toBeNull();
  });

  it("refuses non-https projection hosts and credentialed or path-bearing origins", () => {
    expect(resolveAllowedOrigin("http://sales.integratewise.ai", env)).toBeNull();
    expect(resolveAllowedOrigin("https://user:pass@app.integratewise.ai", env)).toBeNull();
    expect(resolveAllowedOrigin("https://app.integratewise.ai/path", env)).toBeNull();
  });

  it("never echoes an origin other than the one requested", () => {
    for (const candidate of ["https://evil.example", "https://app.integratewise.ai"]) {
      const resolved = resolveAllowedOrigin(candidate, env);
      expect(resolved === null || resolved === candidate).toBe(true);
    }
  });
});

describe("cors headers", () => {
  it("varies on Origin even when the origin is denied", () => {
    expect(corsHeadersFor(null)).toEqual({ Vary: "Origin" });
  });

  it("emits credentialed headers only for an admitted origin", () => {
    expect(corsHeadersFor("https://app.integratewise.ai")).toEqual({
      "Access-Control-Allow-Origin": "https://app.integratewise.ai",
      "Access-Control-Allow-Credentials": "true",
      Vary: "Origin",
    });
  });

  it("applies headers in place and omits ACAO when denied", () => {
    const denied = applyCorsHeaders(new Response("{}"), null);
    expect(denied.headers.get("Access-Control-Allow-Origin")).toBeNull();
    expect(denied.headers.get("Vary")).toBe("Origin");

    const allowed = applyCorsHeaders(new Response("{}"), "https://sales.integratewise.ai");
    expect(allowed.headers.get("Access-Control-Allow-Origin")).toBe(
      "https://sales.integratewise.ai"
    );
    expect(allowed.headers.get("Access-Control-Allow-Credentials")).toBe("true");
  });
});
