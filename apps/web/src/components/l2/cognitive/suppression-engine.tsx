/**
 * Suppression Engine — §15.2 Spec Compliance
 *
 * Prevents users from being overwhelmed by low-signal Twin activity.
 * Uses token-bucket algorithm for throttling. Groups low-value signals
 * into summaries per time window.
 *
 * Rules for bypassing suppression:
 * - Material impact bypasses
 * - Time-sensitive bypasses
 * - High-confidence bypasses
 * - Policy-required bypasses
 * - User-requested bypasses
 */

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Signal {
  id: string;
  category: string;
  title: string;
  description: string;
  confidence: number;
  materialImpact: boolean;
  timeSensitive: boolean;
  policyRequired: boolean;
  userRequested: boolean;
  timestamp: number;
}

export interface SuppressedSignal {
  signal: Signal;
  reason: string;
  suppressedAt: number;
}

export interface SuppressionConfig {
  /** Max signals per category per time window */
  maxPerCategory: number;
  /** Time window in ms */
  timeWindow: number;
  /** Max total signals per time window */
  maxTotal: number;
  /** Confidence threshold for auto-suppression */
  confidenceThreshold: number;
}

export interface SuppressionResult {
  /** Whether the signal should be shown */
  allowed: boolean;
  /** Reason for decision */
  reason: string;
  /** If suppressed, the count of similar signals in window */
  suppressedCount?: number;
  /** If grouped, the summary of grouped signals */
  groupedSummary?: string;
}

export interface SuppressionSummary {
  totalSuppressed: number;
  byCategory: Record<string, number>;
  timeWindowStart: number;
  message: string;
}

// ─── Default Config ──────────────────────────────────────────────────────────

const DEFAULT_CONFIG: SuppressionConfig = {
  maxPerCategory: 3,
  timeWindow: 60_000, // 1 minute
  maxTotal: 10,
  confidenceThreshold: 0.3,
};

// ─── Suppression Engine ──────────────────────────────────────────────────────

export class SuppressionEngine {
  private config: SuppressionConfig;
  private signalHistory: Signal[] = [];
  private suppressedHistory: SuppressedSignal[] = [];

  constructor(config: Partial<SuppressionConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * Evaluate whether a signal should be shown or suppressed.
   */
  evaluate(signal: Signal): SuppressionResult {
    const now = Date.now();
    const windowStart = now - this.config.timeWindow;

    // Clean old signals
    this.signalHistory = this.signalHistory.filter((s) => s.timestamp > windowStart);
    this.suppressedHistory = this.suppressedHistory.filter(
      (s) => s.suppressedAt > windowStart
    );

    // Bypass rules — these signals always get through
    if (signal.materialImpact) {
      return { allowed: true, reason: "Material impact — bypasses suppression" };
    }
    if (signal.timeSensitive) {
      return { allowed: true, reason: "Time-sensitive — bypasses suppression" };
    }
    if (signal.policyRequired) {
      return { allowed: true, reason: "Policy required — bypasses suppression" };
    }
    if (signal.userRequested) {
      return { allowed: true, reason: "User requested — bypasses suppression" };
    }
    if (signal.confidence >= 0.8) {
      return { allowed: true, reason: "High confidence — bypasses suppression" };
    }

    // Low confidence auto-suppress
    if (signal.confidence < this.config.confidenceThreshold) {
      this.suppressedHistory.push({
        signal,
        reason: `Low confidence (${signal.confidence} < ${this.config.confidenceThreshold})`,
        suppressedAt: now,
      });
      return {
        allowed: false,
        reason: "Low confidence — auto-suppressed",
        suppressedCount: this.getSuppressedCount(signal.category),
      };
    }

    // Category frequency cap
    const categoryCount = this.getCategoryCount(signal.category);
    if (categoryCount >= this.config.maxPerCategory) {
      this.suppressedHistory.push({
        signal,
        reason: `Category cap reached (${categoryCount}/${this.config.maxPerCategory})`,
        suppressedAt: now,
      });
      return {
        allowed: false,
        reason: `Category "${signal.category}" at frequency cap`,
        suppressedCount: this.getSuppressedCount(signal.category),
      };
    }

    // Total frequency cap
    const totalCount = this.signalHistory.length;
    if (totalCount >= this.config.maxTotal) {
      this.suppressedHistory.push({
        signal,
        reason: `Total cap reached (${totalCount}/${this.config.maxTotal})`,
        suppressedAt: now,
      });
      return {
        allowed: false,
        reason: "Total signal cap reached",
        suppressedCount: this.suppressedHistory.length,
      };
    }

    // Low-value signal throttling — group into summary
    if (this.isLowValue(signal)) {
      const similarCount = this.signalHistory.filter(
        (s) => s.category === signal.category
      ).length;

      if (similarCount >= 2) {
        this.suppressedHistory.push({
          signal,
          reason: "Low-value — grouped into summary",
          suppressedAt: now,
        });
        return {
          allowed: false,
          reason: "Low-value signal — grouped",
          suppressedCount: similarCount,
          groupedSummary: `${similarCount + 1} ${signal.category} signals grouped`,
        };
      }
    }

    // Allow — record in history
    this.signalHistory.push(signal);
    return { allowed: true, reason: "Passed all suppression checks" };
  }

  /**
   * Get suppression summary for a time window.
   */
  getSummary(): SuppressionSummary {
    const now = Date.now();
    const windowStart = now - this.config.timeWindow;
    const recent = this.suppressedHistory.filter((s) => s.suppressedAt > windowStart);

    const byCategory: Record<string, number> = {};
    for (const s of recent) {
      byCategory[s.signal.category] = (byCategory[s.signal.category] || 0) + 1;
    }

    return {
      totalSuppressed: recent.length,
      byCategory,
      timeWindowStart: windowStart,
      message:
        recent.length > 0
          ? `${recent.length} suggestion${recent.length !== 1 ? "s" : ""} consolidated in the last ${Math.round(this.config.timeWindow / 1000)}s`
          : "No suggestions suppressed",
    };
  }

  /**
   * Reset history.
   */
  reset() {
    this.signalHistory = [];
    this.suppressedHistory = [];
  }

  // ─── Private Helpers ─────────────────────────────────────────────────────

  private getCategoryCount(category: string): number {
    const now = Date.now();
    const windowStart = now - this.config.timeWindow;
    return this.signalHistory.filter(
      (s) => s.category === category && s.timestamp > windowStart
    ).length;
  }

  private getSuppressedCount(category: string): number {
    const now = Date.now();
    const windowStart = now - this.config.timeWindow;
    return this.suppressedHistory.filter(
      (s) => s.signal.category === category && s.suppressedAt > windowStart
    ).length;
  }

  private isLowValue(signal: Signal): boolean {
    return (
      signal.confidence < 0.5 &&
      !signal.materialImpact &&
      !signal.timeSensitive &&
      !signal.policyRequired
    );
  }
}

// ─── Suppression Summary Component ───────────────────────────────────────────

export function SuppressionSummaryDisplay({
  summary,
}: {
  summary: SuppressionSummary;
}) {
  if (summary.totalSuppressed === 0) return null;

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/50 text-xs text-muted-foreground">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
      <span>{summary.message}</span>
    </div>
  );
}

// ─── Singleton Instance ──────────────────────────────────────────────────────

export const defaultSuppressionEngine = new SuppressionEngine();
