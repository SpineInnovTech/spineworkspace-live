import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  OPENROUTER_VERIFIER_KEY,
  beginOpenRouterConnect,
  generateCodeVerifier,
  s256Challenge,
  takeOpenRouterCallback,
} from "./openrouter-pkce";

function memoryStorage() {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
}

describe("openrouter PKCE", () => {
  it("makes a 43-char base64url verifier", () => {
    const v = generateCodeVerifier();
    expect(v).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(generateCodeVerifier()).not.toBe(v);
  });

  it("computes the RFC 7636 S256 challenge", async () => {
    // RFC 7636 appendix B test vector.
    expect(await s256Challenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk")).toBe(
      "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM"
    );
    const v = generateCodeVerifier();
    expect(await s256Challenge(v)).toBe(createHash("sha256").update(v).digest("base64url"));
  });

  it("builds the authorize URL and stores the verifier in session storage", async () => {
    const storage = memoryStorage();
    const url = new URL(await beginOpenRouterConnect("https://platform.test/intelligence/models", storage));
    expect(url.origin + url.pathname).toBe("https://openrouter.ai/auth");
    expect(url.searchParams.get("callback_url")).toBe("https://platform.test/intelligence/models");
    expect(url.searchParams.get("code_challenge_method")).toBe("S256");
    const verifier = storage.map.get(OPENROUTER_VERIFIER_KEY)!;
    expect(url.searchParams.get("code_challenge")).toBe(await s256Challenge(verifier));
  });

  it("only consumes a ?code= this tab asked for, exactly once", () => {
    const storage = memoryStorage();
    expect(takeOpenRouterCallback("?code=abc", storage)).toBeNull();
    storage.setItem(OPENROUTER_VERIFIER_KEY, "v".repeat(43));
    expect(takeOpenRouterCallback("", storage)).toBeNull();
    expect(takeOpenRouterCallback("?code=abc", storage)).toEqual({ code: "abc", codeVerifier: "v".repeat(43) });
    expect(takeOpenRouterCallback("?code=abc", storage)).toBeNull();
  });
});
