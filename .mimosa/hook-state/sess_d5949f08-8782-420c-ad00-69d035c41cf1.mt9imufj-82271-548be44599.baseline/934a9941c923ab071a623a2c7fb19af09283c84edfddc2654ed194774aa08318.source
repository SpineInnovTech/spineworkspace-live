import { describe, it, expect } from "vitest";
import { parseRoleIndex, parseViewRegistry, parseRoleEntityCoverage } from "./parser.js";
import { banner, valueToTS } from "./generator.js";

describe("spreadsheet-importer parser", () => {
  it("parses role index from spreadsheet", () => {
    const roles = parseRoleIndex();
    expect(roles.length).toBeGreaterThan(0);
    expect(roles.some((r) => r.canonicalRoleId === "founder")).toBe(true);
  });

  it("parses view registry from spreadsheet", () => {
    const views = parseViewRegistry();
    expect(views.length).toBe(192);
  });

  it("parses role entity matrix", () => {
    const roleEntities = parseRoleEntityCoverage();
    expect(roleEntities.length).toBeGreaterThan(0);
  });
});

describe("spreadsheet-importer generator helpers", () => {
  it("generates deterministic banner", () => {
    const b = banner("v2.0");
    expect(b).toContain("Source version: v2.0");
  });

  it("converts values to TS code correctly", () => {
    expect(valueToTS("hello")).toBe('"hello"');
    expect(valueToTS(123)).toBe("123");
    expect(valueToTS(["a", "b"])).toBe('["a", "b"]');
  });
});
