import type { BoardSurfaceState } from "./types";

/**
 * Context trust evaluation for Board surfaces.
 *
 * Canon: PROJECTION-COVERAGE-CANON, ADR-2026-09-15-01 invariant 8.
 *
 *  - Coverage (a permitted source supplies the domain) and quality (the data
 *    is current and usable) are reported separately. A domain that is covered
 *    but stale is stale, never silently current.
 *  - Unmet coverage reports `unmet` with zero confidence. No score is invented.
 *  - A projection snapshot is a rebuildable cache (`context_hash`,
 *    `freshness_at`, `coverage_jsonb`, `expires_at`). An expired snapshot is
 *    stale; a snapshot is never treated as truth.
 *
 * The Board does not compute coverage. It reads what the Projection Engine
 * reports and refuses to upgrade anything the owner did not evidence.
 */

export type CoverageStatus = "met" | "partially_met" | "unmet" | "restricted" | "unresolved";
export type QualityStatus = "current" | "stale" | "incomplete" | "conflicting" | "unknown";

export interface DomainTrust {
  domain: string;
  coverage: CoverageStatus;
  quality: QualityStatus;
  message?: string;
}

/** What the owner reported about the context snapshot behind a projection. */
export interface ContextSnapshotReport {
  contextAvailable: boolean;
  /** Owner-reported freshness label (for example `current`, `stale`). */
  freshness?: string;
  freshnessAt?: string;
  expiresAt?: string;
  contextHash?: string;
  /** Per-domain coverage and quality, when the Projection Engine supplies it. */
  domains?: DomainTrust[];
  /** Owner-reported 0..1 confidence. Never computed by the Board. */
  confidence?: number;
}

export interface ContextTrust {
  coverage: CoverageStatus;
  quality: QualityStatus;
  /** 0..1 when reported or when coverage is unmet (0). `null` when not reported. */
  confidence: number | null;
  confidenceLabel: string;
  state: BoardSurfaceState;
  /** True only when coverage is met and quality is current and unexpired. */
  usableForDecisions: boolean;
  verdict: string;
  reasons: string[];
  snapshot: {
    contextHash: string | null;
    freshnessAt: string | null;
    expiresAt: string | null;
    expired: boolean;
  };
  domains: DomainTrust[];
}

const COVERAGE_VALUES: readonly CoverageStatus[] = [
  "met",
  "partially_met",
  "unmet",
  "restricted",
  "unresolved",
];
const QUALITY_VALUES: readonly QualityStatus[] = [
  "current",
  "stale",
  "incomplete",
  "conflicting",
  "unknown",
];

/** Worst-first, so a rollup can never read better than its worst domain. */
const QUALITY_SEVERITY: readonly QualityStatus[] = [
  "conflicting",
  "stale",
  "incomplete",
  "unknown",
  "current",
];

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function str(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value : undefined;
}

function pick(source: Record<string, unknown>, ...keys: string[]): unknown {
  for (const key of keys) {
    if (source[key] !== undefined && source[key] !== null) return source[key];
  }
  return undefined;
}

function parseDomains(value: unknown): DomainTrust[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const domains = value.flatMap((entry): DomainTrust[] => {
    const item = record(entry);
    const domain = item ? str(item.domain) : undefined;
    if (!item || !domain) return [];
    const coverage = COVERAGE_VALUES.includes(item.coverage as CoverageStatus)
      ? (item.coverage as CoverageStatus)
      : "unresolved";
    const quality = QUALITY_VALUES.includes(item.quality as QualityStatus)
      ? (item.quality as QualityStatus)
      : "unknown";
    return [{ domain, coverage, quality, message: str(item.message) }];
  });
  return domains.length > 0 ? domains : undefined;
}

/**
 * Reads the owner's continuity/snapshot block. Accepts both camelCase and the
 * snapshot column names so the Board follows whichever shape the Projection
 * Engine response carries, without guessing at values it did not send.
 */
export function readSnapshotReport(continuity: unknown): ContextSnapshotReport {
  const source = record(continuity) ?? {};
  const confidence = pick(source, "confidence");
  return {
    contextAvailable: source.contextAvailable === true,
    freshness: str(source.freshness),
    freshnessAt: str(pick(source, "freshnessAt", "freshness_at", "lastHydratedAt")),
    expiresAt: str(pick(source, "expiresAt", "expires_at")),
    contextHash: str(pick(source, "contextHash", "context_hash")),
    domains: parseDomains(pick(source, "coverage", "coverage_jsonb", "domains")),
    confidence:
      typeof confidence === "number" && confidence >= 0 && confidence <= 1 ? confidence : undefined,
  };
}

function rollupCoverage(domains: DomainTrust[]): CoverageStatus {
  const every = (status: CoverageStatus) => domains.every((d) => d.coverage === status);
  if (every("met")) return "met";
  if (every("unmet")) return "unmet";
  if (every("restricted")) return "restricted";
  if (every("unresolved")) return "unresolved";
  return "partially_met";
}

function rollupQuality(domains: DomainTrust[]): QualityStatus {
  for (const level of QUALITY_SEVERITY) {
    if (domains.some((d) => d.quality === level)) return level;
  }
  return "unknown";
}

function qualityFromLabel(freshness: string | undefined): QualityStatus {
  switch (freshness) {
    case "current":
      return "current";
    case "stale":
      return "stale";
    case "partial":
      return "incomplete";
    default:
      return "unknown";
  }
}

function titleCase(value: string): string {
  const spaced = value.replace(/_/g, " ");
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export function evaluateContextTrust(
  report: ContextSnapshotReport,
  now: Date = new Date()
): ContextTrust {
  const reasons: string[] = [];
  const expiresMs = report.expiresAt ? Date.parse(report.expiresAt) : Number.NaN;
  const expired = Number.isFinite(expiresMs) && expiresMs <= now.getTime();
  const snapshot = {
    contextHash: report.contextHash ?? null,
    freshnessAt: report.freshnessAt ?? null,
    expiresAt: report.expiresAt ?? null,
    expired,
  };

  if (!report.contextAvailable) {
    return {
      coverage: "unmet",
      quality: "unknown",
      confidence: 0,
      confidenceLabel: "Low (0) — coverage unmet, no score reported",
      state: "partial",
      usableForDecisions: false,
      verdict: "Unmet",
      reasons: ["No business context is available for this workspace, so no score is reported."],
      snapshot,
      domains: [],
    };
  }

  const domains = report.domains ?? [];
  let coverage: CoverageStatus;
  let quality: QualityStatus;

  if (domains.length > 0) {
    coverage = rollupCoverage(domains);
    quality = rollupQuality(domains);
  } else {
    coverage = "unresolved";
    quality = qualityFromLabel(report.freshness);
    reasons.push(
      "The owner reports that context exists but did not report per-domain coverage, so coverage is unresolved rather than met."
    );
  }

  if (quality === "current" && !report.freshnessAt) {
    quality = "unknown";
    reasons.push("Freshness is claimed as current but no freshness timestamp was reported, so it is not evidenced.");
  }

  if (expired) {
    quality = "stale";
    reasons.push(
      "The projection snapshot has expired. It is a rebuildable cache, so it is shown as stale until the Projection Engine rebuilds it from canonical state."
    );
  } else if (!report.expiresAt) {
    reasons.push("Snapshot expiry was not reported.");
  }

  if (coverage === "unmet") {
    reasons.push("Required context domains are unmet. No score is reported.");
  }

  const usableForDecisions = coverage === "met" && quality === "current" && !expired;

  let confidence: number | null;
  let confidenceLabel: string;
  if (coverage === "unmet") {
    confidence = 0;
    confidenceLabel = "Low (0) — coverage unmet, no score reported";
  } else if (typeof report.confidence === "number") {
    confidence = report.confidence;
    confidenceLabel = `${Math.round(report.confidence * 100)}% as reported by the Projection Engine`;
  } else {
    confidence = null;
    confidenceLabel = "Not reported";
  }

  let verdict: string;
  let state: BoardSurfaceState;
  if (coverage === "unmet") {
    verdict = "Unmet";
    state = "partial";
  } else if (quality === "stale" || quality === "incomplete" || quality === "conflicting") {
    verdict = titleCase(quality);
    state = "partial";
  } else if (coverage === "unresolved" || quality === "unknown") {
    verdict = "Unverified";
    state = "unverified";
  } else if (usableForDecisions) {
    verdict = "Current";
    state = "ready";
  } else {
    verdict = titleCase(coverage);
    state = "partial";
  }

  return {
    coverage,
    quality,
    confidence,
    confidenceLabel,
    state,
    usableForDecisions,
    verdict,
    reasons,
    snapshot,
    domains,
  };
}
