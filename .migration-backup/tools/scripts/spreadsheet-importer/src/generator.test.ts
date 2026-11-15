import { describe, it, expect, beforeAll } from "vitest";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { banner, valueToTS } from "./generator.js";
import type { RoleIndexEntry, ViewRegistryEntry, RoleEntityCoverageEntry } from "./types.js";

// TODO: restore the spec fixture under version control — it is the source of truth
// for role/view/entity coverage. The file lives in the docs wiki at
// docs/specifications/surfaces/role-workbench-package/
// (SpineWorkspace_Definitive_Role_Workbench_Mapping_Master.xlsx) but was never
// committed, so fresh checkouts fail these tests. Guarding until restored.
const FIXTURE_PATH = resolve(
  __dirname,
  "../../../docs/specifications/surfaces/role-workbench-package/SpineWorkspace_Definitive_Role_Workbench_Mapping_Master.xlsx"
);
const fixtureAvailable = existsSync(FIXTURE_PATH);

describe.skipIf(!fixtureAvailable)("spreadsheet-importer parser", () => {
  // Dynamically import parser (which loads xlsx) only when the fixture is present.
  // This prevents a "Cannot find package 'xlsx'" error in CI where the fixture
  // and the CDN-sourced xlsx tarball may not be available.
  // `!` assertions are safe here: beforeAll runs before any it() callback.
  let parseRoleIndex!: () => RoleIndexEntry[];
  let parseViewRegistry!: () => ViewRegistryEntry[];
  let parseRoleEntityCoverage!: () => RoleEntityCoverageEntry[];

  beforeAll(async () => {
    const parser = await import("./parser.js");
    parseRoleIndex = parser.parseRoleIndex;
    parseViewRegistry = parser.parseViewRegistry;
    parseRoleEntityCoverage = parser.parseRoleEntityCoverage;
  });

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
