/**
 * MCP Pool — Version Resolver.
 *
 * Handles capability + version resolution using semver-like matching.
 * Currently implements exact-match and prefix-match; can be extended
 * to full semver ranges (^, ~, >=, etc.) via the `semver` package.
 */

import type { CapabilityDeclaration, CapabilityQuery } from "./types";

export interface VersionMatch {
  declaration: CapabilityDeclaration;
  score: number; // Higher = better match
}

/**
 * Find the best-matching capability declaration given a query.
 * Returns all matches sorted by best score, or empty array.
 */
export function resolveVersion(
  candidates: CapabilityDeclaration[],
  query: CapabilityQuery,
): CapabilityDeclaration | null {
  const matches: VersionMatch[] = [];

  for (const cap of candidates) {
    if (cap.name !== query.capability) continue;

    // No version constraint → any match works
    if (!query.version) {
      matches.push({ declaration: cap, score: 0 });
      continue;
    }

    const score = compareVersion(cap.version, query.version);
    if (score >= 0) {
      matches.push({ declaration: cap, score });
    }
  }

  if (matches.length === 0) return null;

  // Sort descending by score (best first)
  matches.sort((a, b) => b.score - a.score);
  return matches[0].declaration;
}

/**
 * Simple version comparison.
 * Returns a score: higher = better match. -1 = no match.
 *
 * Strategies:
 * - Exact match → highest score (100)
 * - Prefix match (e.g. "1." matches "1.2.3") → medium score (50 - diff segments)
 * - Fallback to no match
 */
function compareVersion(actual: string, constraint: string): number {
  // Exact match
  if (actual === constraint) return 100;

  // Prefix match: constraint ending with "." means "any sub-version"
  if (constraint.endsWith(".") && actual.startsWith(constraint)) {
    const actualParts = actual.split(".");
    const constraintParts = constraint.split(".").filter(Boolean);
    return 50 - (actualParts.length - constraintParts.length);
  }

  // Prefix match: constraint shorter and actual starts with it
  // e.g. constraint "1.0" matches "1.0.0", "1.0.1", etc.
  if (actual.startsWith(constraint) && !constraint.includes(".") === false) {
    const diff = actual.length - constraint.length;
    if (diff > 0 && actual[constraint.length] === ".") {
      return 40 - diff;
    }
  }

  // Major-version match (e.g. constraint "1" matches any "1.x.x")
  if (!constraint.includes(".") && !constraint.includes("*")) {
    const actualMajor = actual.split(".")[0];
    if (actualMajor === constraint) return 30;
  }

  return -1;
}
