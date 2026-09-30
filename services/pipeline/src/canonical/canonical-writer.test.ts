import { describe, it, expect } from "vitest";
import { validateBoundaryGuard } from "./canonical-writer";

/**
 * R8 BOUNDARY ENFORCEMENT TESTS
 *
 * These tests ensure the canonical writer never targets D1 as the
 * canonical store. Neon PostgreSQL is the single source of truth.
 *
 * R8 = Pipeline writes canonical entities to Neon, not D1.
 * See: docs/architecture/SPINEWORKSPACE_ARCHITECTURE.md §7.4
 */

function makeNeonSql() {
  return (() => []) as any;
}

function makeD1() {
  return {
    prepare: () => ({
      bind: () => ({
        run: () => Promise.resolve({ meta: {} }),
        first: () => Promise.resolve(null),
        all: () => Promise.resolve({ results: [] }),
      }),
    }),
  } as any;
}

describe("R8: Canonical Spine Writer boundary enforcement", () => {
  it("rejects writes when Neon SQL is missing (D1-only would be canonical)", () => {
    const result = validateBoundaryGuard(undefined, makeD1());
    expect(result.valid).toBe(false);
    expect(result.error).toContain("R8 VIOLATION");
    expect(result.error).toContain("Neon SQL function is required");
  });

  it("rejects writes when only Neon SQL is undefined", () => {
    const result = validateBoundaryGuard(undefined, undefined);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("R8 VIOLATION");
  });

  it("accepts writes when Neon SQL is provided (D1 optional as edge cache)", () => {
    const result = validateBoundaryGuard(makeNeonSql(), makeD1());
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it("accepts writes when only Neon SQL is provided (no D1)", () => {
    const result = validateBoundaryGuard(makeNeonSql(), undefined);
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });
});
