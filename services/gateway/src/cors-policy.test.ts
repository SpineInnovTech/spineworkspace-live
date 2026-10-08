import { describe, expect, it } from "vitest";

import { ensureCredentialedCors } from "./cors-policy";

const allowed = ["https://account-success.test.spineworkspace.com", "https://app.spineworkspace.com"];
const req = (origin?: string) =>
  new Request("https://gateway.test.spineworkspace.com/api/v1/projections/profile", {
    headers: origin ? { Origin: origin } : {},
  });
const res = (headers: Record<string, string>) => new Response("{}", { headers });

describe("ensureCredentialedCors", () => {
  it("adds credentials + Vary for an echoed, allowlisted origin", () => {
    const origin = "https://account-success.test.spineworkspace.com";
    const out = ensureCredentialedCors(res({ "Access-Control-Allow-Origin": origin }), req(origin), allowed);
    expect(out.headers.get("Access-Control-Allow-Credentials")).toBe("true");
    expect(out.headers.get("Vary")).toBe("Origin");
  });

  it("does not duplicate an existing Vary: Origin", () => {
    const origin = "https://app.spineworkspace.com";
    const out = ensureCredentialedCors(
      res({ "Access-Control-Allow-Origin": origin, Vary: "Accept, Origin" }),
      req(origin),
      allowed
    );
    expect(out.headers.get("Vary")).toBe("Accept, Origin");
  });

  it("never adds credentials for wildcard, mismatched or non-allowlisted origins", () => {
    const wildcard = ensureCredentialedCors(res({ "Access-Control-Allow-Origin": "*" }), req("https://app.spineworkspace.com"), allowed);
    expect(wildcard.headers.get("Access-Control-Allow-Credentials")).toBeNull();

    const mismatch = ensureCredentialedCors(
      res({ "Access-Control-Allow-Origin": "https://app.spineworkspace.com" }),
      req("https://account-success.test.spineworkspace.com"),
      allowed
    );
    expect(mismatch.headers.get("Access-Control-Allow-Credentials")).toBeNull();

    const evil = "https://evil.example";
    const notAllowed = ensureCredentialedCors(res({ "Access-Control-Allow-Origin": evil }), req(evil), allowed);
    expect(notAllowed.headers.get("Access-Control-Allow-Credentials")).toBeNull();

    const noAcao = ensureCredentialedCors(res({}), req("https://app.spineworkspace.com"), allowed);
    expect(noAcao.headers.get("Access-Control-Allow-Credentials")).toBeNull();
  });
});
