import { describe, expect, it } from "vitest";
import {
  ENTRY_PROJECTION_LABELS,
  RESERVED_ENTRY_LABELS,
  parseEntryHostname,
} from "./entry-hosts";
import {
  ALL_ESTATE_SURFACES,
  FIXED_SIDEBAR_GRAMMAR,
  WORK_ALIASES,
  WORK_PROJECTIONS,
  estateProjectionIdForLabel,
  estateProjectionLabels,
  estateReservedLabels,
} from "./domain-estate";

describe("domain-estate inventory", () => {
  it("has unique labels across the estate", () => {
    const labels = ALL_ESTATE_SURFACES.map((s) => s.label);
    expect(new Set(labels).size).toBe(labels.length);
  });

  it("derives entry projection labels from the estate", () => {
    expect([...ENTRY_PROJECTION_LABELS].sort()).toEqual(
      [...estateProjectionLabels()].sort()
    );
  });

  it("keeps reserved and projection labels disjoint", () => {
    const reserved = new Set(estateReservedLabels());
    for (const label of estateProjectionLabels()) {
      expect(reserved.has(label)).toBe(false);
    }
  });

  it("resolves aliases to canonical projection ids", () => {
    expect(estateProjectionIdForLabel("cs")).toBe("account-success");
    expect(estateProjectionIdForLabel("businessops")).toBe("operations");
    expect(estateProjectionIdForLabel("service")).toBe("support");
    expect(estateProjectionIdForLabel("engineering")).toBe("productengineering");
  });

  it("includes founder department hosts as work projections", () => {
    const labels = new Set(WORK_PROJECTIONS.map((s) => s.label));
    for (const required of [
      "account-success",
      "technical-account-success",
      "sales",
      "marketing",
      "finance",
      "support",
      "ops",
      "founderops",
      "brandstore",
    ]) {
      expect(labels.has(required)).toBe(true);
    }
  });

  it("locks the fixed sidebar grammar at seven primaries", () => {
    expect(FIXED_SIDEBAR_GRAMMAR).toEqual([
      "Home",
      "My Work",
      "Communications",
      "Personal",
      "Work",
      "Platform",
      "Administration",
    ]);
  });

  it("parses work hosts as projections and common hosts as canonical", () => {
    expect(parseEntryHostname("sales.spineworkspace.com").kind).toBe("projection");
    expect(parseEntryHostname("brandstore.spineworkspace.com").kind).toBe(
      "projection"
    );
    expect(parseEntryHostname("onboarding.spineworkspace.com").kind).toBe(
      "canonical"
    );
    expect(parseEntryHostname("portfolio.spineworkspace.com").kind).toBe(
      "canonical"
    );
    expect(parseEntryHostname("auth.spineworkspace.com").projectionHint).toBeNull();
  });

  it("lists every alias as a work-alias surface", () => {
    expect(WORK_ALIASES.every((a) => a.class === "work-alias")).toBe(true);
  });

  it("includes deploy env labels in reserved entry set", () => {
    expect(RESERVED_ENTRY_LABELS).toContain("staging");
    expect(RESERVED_ENTRY_LABELS).toContain("dev");
  });
});
