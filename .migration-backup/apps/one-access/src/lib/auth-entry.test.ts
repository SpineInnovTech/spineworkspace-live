import { describe, expect, it } from "vitest";
import { identityEntryUrl, identityReturnTarget } from "./auth-entry";

const production = { NODE_ENV: "production", WEB_APP_URL: "https://workspace.example.test" };

describe("legacy identity entry delegation", () => {
  it.each(["login", "signup"] as const)("delegates %s with the explicit Platform return", (mode) => {
    const url = new URL(identityEntryUrl(mode, undefined, production)!);
    expect(url.origin).toBe(production.WEB_APP_URL);
    expect(url.pathname).toBe(`/${mode}`);
    expect(url.searchParams.get("next")).toBe("/auth/platform?target=integrations");
  });

  it("preserves a safe internal return without forwarding other parameters", () => {
    const url = new URL(identityEntryUrl("login", "/workspace/accounts?view=mine#record", production)!);
    expect(url.searchParams.get("next")).toBe("/workspace/accounts?view=mine#record");
    expect([...url.searchParams.keys()]).toEqual(["next"]);
  });

  it.each([
    "https://attacker.example/steal",
    "https://workspace.example.test/absolute",
    "//attacker.example/steal",
    "/\\attacker.example/steal",
    "/workspace\nforged",
    "javascript:alert(1)",
  ])("does not forward an unsafe or external return: %s", (returnTo) => {
    const url = new URL(identityEntryUrl("login", returnTo, production)!);
    expect(url.searchParams.get("next")).toBe("/auth/platform?target=integrations");
  });

  it.each([
    undefined,
    "",
    "not a URL",
    "http://workspace.example.test",
    "http://localhost:3012",
    "https://user:password@workspace.example.test",
    "https://workspace.example.test/login",
    "https://workspace.example.test?redirect=elsewhere",
    "https://workspace.example.test#fragment",
    "javascript:alert(1)",
  ])("does not invent an identity origin for invalid production configuration: %s", (configured) => {
    expect(identityEntryUrl("login", undefined, { NODE_ENV: "production", WEB_APP_URL: configured })).toBeNull();
  });

  it.each(["localhost", "127.0.0.1", "[::1]"])("allows configured HTTP loopback during development: %s", (host) => {
    const configured = `http://${host}:3012`;
    const url = new URL(identityEntryUrl("signup", undefined, { NODE_ENV: "development", WEB_APP_URL: configured })!);
    expect(url.origin).toBe(configured);
    expect(url.pathname).toBe("/signup");
  });

  it("uses the existing public configuration name when the server setting is absent", () => {
    expect(identityEntryUrl("login", undefined, { NEXT_PUBLIC_WEB_APP_URL: production.WEB_APP_URL })).not.toBeNull();
    expect(identityEntryUrl("login", undefined, { WEB_APP_URL: "", NEXT_PUBLIC_WEB_APP_URL: production.WEB_APP_URL })).toBeNull();
  });

  it("reads only a single return value and ignores credential or provider parameters", () => {
    expect(identityReturnTarget({ next: "/integrate", email: "fixture@example.test", provider: "github" })).toBe("/integrate");
    expect(identityReturnTarget({ next: ["/one", "/two"], password: "fixture-only" })).toBeUndefined();
    expect(identityReturnTarget({ returnTo: "/workspace" })).toBe("/workspace");
  });
});
