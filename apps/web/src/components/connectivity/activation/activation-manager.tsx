/**
 * ActivationManager — Connector activation pipeline controller.
 *
 * Manages the full activation lifecycle:
 *   initiated → identity_required → workspace_required → consent_required
 *   → binding → hydrating → active
 *
 * Shows activation progress, consent flow, binding status, and audit history.
 * Follows design system: Forest · Paper · Combo tokens.
 */

"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  CheckCircle2,
  Circle,
  Clock,
  AlertTriangle,
  Shield,
  Link2,
  Database,
  Loader2,
  ChevronDown,
  ChevronRight,
  Play,
  Square,
  RefreshCw,
  History,
  User,
  Building2,
  FileCheck,
  Zap,
  X,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/lib/api-client";

// ─── Types ─────────────────────────────────────────────────────────────────

type ActivationState =
  | "initiated"
  | "identity_required"
  | "workspace_required"
  | "consent_required"
  | "binding"
  | "hydrating"
  | "active"
  | "failed"
  | "deactivated";

interface ConnectorInfo {
  id: string;
  name: string;
  category: string;
  icon?: string;
}

interface ActivationStatus {
  connector: ConnectorInfo;
  state: ActivationState;
  consentGranted: boolean;
  consentUrl?: string;
  bindingProgress?: number; // 0–100
  bindingMessage?: string;
  hydrationProgress?: number; // 0–100
  hydrationMessage?: string;
  error?: string;
  startedAt?: string;
  updatedAt?: string;
  activatedAt?: string;
}

interface ActivationHistoryEntry {
  id: string;
  connectorId: string;
  connectorName: string;
  action: "activated" | "deactivated" | "reactivated" | "failed";
  state: ActivationState;
  message: string;
  timestamp: string;
  performedBy: string;
}

interface ActivationManagerProps {
  /** Tenant ID for scoping activation calls */
  tenantId?: string;
  /** Optional initial activation statuses */
  initialStatuses?: ActivationStatus[];
  /** Called when an activation completes */
  onActivationComplete?: (connectorId: string) => void;
  /** Called when deactivation occurs */
  onDeactivationComplete?: (connectorId: string) => void;
  className?: string;
}

// ─── State Machine Config ──────────────────────────────────────────────────

const ACTIVATION_STATES: ActivationState[] = [
  "initiated",
  "identity_required",
  "workspace_required",
  "consent_required",
  "binding",
  "hydrating",
  "active",
];

const STATE_META: Record<
  ActivationState,
  { label: string; icon: React.ReactNode; description: string }
> = {
  initiated: {
    label: "Initiated",
    icon: <Play className="w-4 h-4" />,
    description: "Activation request created",
  },
  identity_required: {
    label: "Identity Required",
    icon: <User className="w-4 h-4" />,
    description: "Verify identity with the provider",
  },
  workspace_required: {
    label: "Workspace Required",
    icon: <Building2 className="w-4 h-4" />,
    description: "Select or create workspace",
  },
  consent_required: {
    label: "Consent Required",
    icon: <FileCheck className="w-4 h-4" />,
    description: "Grant access permissions",
  },
  binding: {
    label: "Binding",
    icon: <Link2 className="w-4 h-4" />,
    description: "Linking connector to workspace",
  },
  hydrating: {
    label: "Hydrating",
    icon: <Database className="w-4 h-4" />,
    description: "Syncing initial data",
  },
  active: {
    label: "Active",
    icon: <Zap className="w-4 h-4" />,
    description: "Connector is live",
  },
  failed: {
    label: "Failed",
    icon: <AlertTriangle className="w-4 h-4" />,
    description: "Activation encountered an error",
  },
  deactivated: {
    label: "Deactivated",
    icon: <Square className="w-4 h-4" />,
    description: "Connector is inactive",
  },
};

// ─── Helpers ───────────────────────────────────────────────────────────────

function stateIndex(state: ActivationState): number {
  const idx = ACTIVATION_STATES.indexOf(state);
  return idx >= 0 ? idx : -1;
}

function isActive(state: ActivationState): boolean {
  return state === "active";
}

function isTerminal(state: ActivationState): boolean {
  return state === "active" || state === "failed" || state === "deactivated";
}

function formatTime(ts?: string): string {
  if (!ts) return "—";
  try {
    return new Date(ts).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return ts;
  }
}

// ─── Pipeline Progress Bar ─────────────────────────────────────────────────

function PipelineProgress({ state }: { state: ActivationState }) {
  const currentIdx = stateIndex(state);
  const total = ACTIVATION_STATES.length;

  if (currentIdx < 0) {
    // Terminal non-active state (failed / deactivated)
    return (
      <div className="flex items-center gap-2 px-1">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--iw-red)]">
          <AlertTriangle className="w-3.5 h-3.5" />
          {STATE_META[state]?.label || state}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-0.5 w-full">
      {ACTIVATION_STATES.map((s, i) => {
        const isCompleted = i < currentIdx;
        const isCurrent = i === currentIdx;
        const isPending = i > currentIdx;

        return (
          <React.Fragment key={s}>
            {/* Step dot */}
            <div
              className={cn(
                "relative flex items-center justify-center w-6 h-6 rounded-full text-[10px] font-semibold transition-all shrink-0",
                isCompleted && "bg-[var(--iw-accent)] text-white",
                isCurrent &&
                  "bg-[var(--iw-forest)] text-white ring-2 ring-[var(--iw-accent)] ring-offset-1 ring-offset-[var(--iw-paper)]",
                isPending && "bg-[var(--iw-paper-deep)] text-[var(--iw-text-muted)]"
              )}
              title={STATE_META[s].label}
            >
              {isCompleted ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : isCurrent ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Circle className="w-3 h-3" />
              )}
            </div>
            {/* Connector line */}
            {i < total - 1 && (
              <div
                className={cn(
                  "flex-1 h-0.5 rounded-full min-w-[6px]",
                  i < currentIdx
                    ? "bg-[var(--iw-accent)]"
                    : "bg-[var(--iw-paper-deep)]"
                )}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

// ─── Consent Panel ─────────────────────────────────────────────────────────

function ConsentPanel({
  status,
  onGrantConsent,
}: {
  status: ActivationStatus;
  onGrantConsent: () => void;
}) {
  return (
    <div className="mt-3 rounded-lg border border-[var(--iw-accent)]/30 bg-[var(--iw-accent)]/5 p-3">
      <div className="flex items-start gap-2">
        <Shield className="w-4 h-4 text-[var(--iw-accent)] mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-[var(--iw-text-strong)]">
            Grant Access Permissions
          </p>
          <p className="text-xs text-[var(--iw-text-muted)] mt-0.5">
            The provider requires your consent before sharing data with
            IntegrateWise. Review the requested permissions and approve.
          </p>
          {status.consentUrl ? (
            <a
              href={status.consentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[var(--iw-accent)] hover:bg-[var(--iw-accent-light)] rounded-md transition-colors"
            >
              <ExternalLinkIcon />
              Review &amp; Approve
            </a>
          ) : (
            <button
              onClick={onGrantConsent}
              className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[var(--iw-accent)] hover:bg-[var(--iw-accent-light)] rounded-md transition-colors"
            >
              <Shield className="w-3 h-3" />
              Grant Consent
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ExternalLinkIcon() {
  return (
    <svg
      className="w-3 h-3"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
      />
    </svg>
  );
}

// ─── Progress Bar ──────────────────────────────────────────────────────────

function ProgressBar({
  value,
  label,
  message,
}: {
  value: number;
  label: string;
  message?: string;
}) {
  return (
    <div className="mt-2">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-medium text-[var(--iw-text-strong)]">
          {label}
        </span>
        <span className="text-xs text-[var(--iw-text-muted)]">{value}%</span>
      </div>
      <div className="w-full h-1.5 bg-[var(--iw-paper-deep)] rounded-full overflow-hidden">
        <div
          className="h-full bg-[var(--iw-accent)] rounded-full transition-all duration-500 ease-out"
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
      {message && (
        <p className="text-xs text-[var(--iw-text-muted)] mt-1">{message}</p>
      )}
    </div>
  );
}

// ─── Activation Card ───────────────────────────────────────────────────────

function ActivationCard({
  status,
  onActivate,
  onDeactivate,
  onGrantConsent,
  onRetry,
}: {
  status: ActivationStatus;
  onActivate: () => void;
  onDeactivate: () => void;
  onGrantConsent: () => void;
  onRetry: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const { connector, state, error } = status;
  const meta = STATE_META[state];

  return (
    <div
      className={cn(
        "rounded-xl border transition-all",
        isActive(state)
          ? "border-[var(--iw-accent)]/40 bg-[var(--iw-accent)]/[0.03]"
          : "border-[var(--iw-rule-light)] bg-[var(--iw-paper-warm)]/60"
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-3 p-3">
        {/* Connector icon */}
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-[var(--iw-paper-deep)] text-[var(--iw-text-muted)]">
          {connector.icon ? (
            <span className="text-lg">{connector.icon}</span>
          ) : (
            <Zap className="w-4 h-4" />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-[var(--iw-text-strong)] truncate">
              {connector.name}
            </h3>
            <span
              className={cn(
                "inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium rounded-full border",
                isActive(state) &&
                  "bg-green-50 text-green-700 border-green-200",
                state === "failed" &&
                  "bg-red-50 text-red-700 border-red-200",
                state === "deactivated" &&
                  "bg-gray-100 text-gray-500 border-gray-200",
                !isActive(state) &&
                  !["failed", "deactivated"].includes(state) &&
                  "bg-amber-50 text-amber-700 border-amber-200"
              )}
            >
              {meta?.icon}
              {meta?.label}
            </span>
          </div>
          <p className="text-xs text-[var(--iw-text-muted)] mt-0.5">
            {connector.category}
            {status.activatedAt && ` · Active since ${formatTime(status.activatedAt)}`}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          {state === "failed" && (
            <button
              onClick={onRetry}
              className="p-1.5 rounded-md text-[var(--iw-accent)] hover:bg-[var(--iw-accent)]/10 transition-colors"
              title="Retry activation"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
          {state === "deactivated" && (
            <button
              onClick={onActivate}
              className="px-2.5 py-1 text-xs font-medium text-white bg-[var(--iw-accent)] hover:bg-[var(--iw-accent-light)] rounded-md transition-colors"
            >
              Activate
            </button>
          )}
          {isActive(state) && (
            <button
              onClick={onDeactivate}
              className="px-2.5 py-1 text-xs font-medium text-[var(--iw-red)] bg-red-50 hover:bg-red-100 border border-red-200 rounded-md transition-colors"
            >
              Deactivate
            </button>
          )}
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1.5 rounded-md text-[var(--iw-text-muted)] hover:bg-[var(--iw-paper-deep)] transition-colors"
          >
            {expanded ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Pipeline Progress (always visible) */}
      <div className="px-3 pb-3">
        <PipelineProgress state={state} />
      </div>

      {/* Error message */}
      {error && (
        <div className="mx-3 mb-3 px-3 py-2 rounded-lg bg-red-50 border border-red-200">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-[var(--iw-red)] mt-0.5 shrink-0" />
            <p className="text-xs text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Consent panel for consent_required state */}
      {state === "consent_required" && !status.consentGranted && (
        <div className="px-3 pb-3">
          <ConsentPanel status={status} onGrantConsent={onGrantConsent} />
        </div>
      )}

      {/* Binding progress */}
      {state === "binding" && status.bindingProgress !== undefined && (
        <div className="px-3 pb-3">
          <ProgressBar
            value={status.bindingProgress}
            label="Binding Resources"
            message={status.bindingMessage}
          />
        </div>
      )}

      {/* Hydration progress */}
      {state === "hydrating" && status.hydrationProgress !== undefined && (
        <div className="px-3 pb-3">
          <ProgressBar
            value={status.hydrationProgress}
            label="Syncing Data"
            message={status.hydrationMessage}
          />
        </div>
      )}

      {/* Expanded detail */}
      {expanded && (
        <div className="border-t border-[var(--iw-rule-light)] px-3 py-3 space-y-2">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-[var(--iw-text-muted)]">Connector ID</span>
              <p className="font-mono text-[var(--iw-text-strong)] mt-0.5">
                {connector.id}
              </p>
            </div>
            <div>
              <span className="text-[var(--iw-text-muted)]">Category</span>
              <p className="text-[var(--iw-text-strong)] mt-0.5">
                {connector.category}
              </p>
            </div>
            <div>
              <span className="text-[var(--iw-text-muted)]">Started</span>
              <p className="text-[var(--iw-text-strong)] mt-0.5">
                {formatTime(status.startedAt)}
              </p>
            </div>
            <div>
              <span className="text-[var(--iw-text-muted)]">Last Updated</span>
              <p className="text-[var(--iw-text-strong)] mt-0.5">
                {formatTime(status.updatedAt)}
              </p>
            </div>
          </div>
          <div className="text-xs">
            <span className="text-[var(--iw-text-muted)]">Current Step</span>
            <p className="text-[var(--iw-text-strong)] mt-0.5">
              {meta?.description}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── History Panel ─────────────────────────────────────────────────────────

function HistoryPanel({
  history,
  expanded,
  onToggle,
}: {
  history: ActivationHistoryEntry[];
  expanded: boolean;
  onToggle: () => void;
}) {
  const actionColors: Record<string, string> = {
    activated: "text-green-600",
    deactivated: "text-gray-500",
    reactivated: "text-[var(--iw-accent)]",
    failed: "text-[var(--iw-red)]",
  };

  return (
    <div className="rounded-xl border border-[var(--iw-rule-light)] bg-[var(--iw-paper-warm)]/60">
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-2 px-3 py-2.5 text-left"
      >
        <History className="w-4 h-4 text-[var(--iw-text-muted)]" />
        <span className="text-sm font-medium text-[var(--iw-text-strong)]">
          Activation History
        </span>
        <span className="text-xs text-[var(--iw-text-muted)] ml-1">
          ({history.length})
        </span>
        <div className="ml-auto">
          {expanded ? (
            <ChevronDown className="w-3.5 h-3.5 text-[var(--iw-text-muted)]" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-[var(--iw-text-muted)]" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-[var(--iw-rule-light)]">
          {history.length === 0 ? (
            <div className="px-3 py-6 text-center">
              <Info className="w-5 h-5 mx-auto mb-1.5 text-[var(--iw-text-faint)]" />
              <p className="text-xs text-[var(--iw-text-muted)]">
                No activation history yet
              </p>
            </div>
          ) : (
            <div className="max-h-64 overflow-y-auto">
              {history.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-start gap-2.5 px-3 py-2.5 border-b border-[var(--iw-rule-light)] last:border-b-0"
                >
                  <div
                    className={cn(
                      "mt-0.5 w-1.5 h-1.5 rounded-full shrink-0",
                      entry.action === "activated" && "bg-green-500",
                      entry.action === "deactivated" && "bg-gray-400",
                      entry.action === "reactivated" && "bg-[var(--iw-accent)]",
                      entry.action === "failed" && "bg-[var(--iw-red)]"
                    )}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[var(--iw-text-strong)]">
                      <span
                        className={cn(
                          "font-medium",
                          actionColors[entry.action]
                        )}
                      >
                        {entry.action.charAt(0).toUpperCase() +
                          entry.action.slice(1)}
                      </span>{" "}
                      <span className="font-medium">
                        {entry.connectorName}
                      </span>
                    </p>
                    <p className="text-[11px] text-[var(--iw-text-muted)] mt-0.5">
                      {entry.message}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[11px] text-[var(--iw-text-muted)]">
                      {formatTime(entry.timestamp)}
                    </p>
                    <p className="text-[10px] text-[var(--iw-text-faint)]">
                      {entry.performedBy}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────

export function ActivationManager({
  tenantId,
  initialStatuses,
  onActivationComplete,
  onDeactivationComplete,
  className,
}: ActivationManagerProps) {
  const [statuses, setStatuses] = useState<ActivationStatus[]>(
    initialStatuses || []
  );
  const [history, setHistory] = useState<ActivationHistoryEntry[]>([]);
  const [loading, setLoading] = useState(!initialStatuses);
  const [error, setError] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [filterState, setFilterState] = useState<string>("all");

  // Fetch activation statuses
  const fetchStatuses = useCallback(async () => {
    try {
      setLoading(true);
      const query = tenantId ? `?tenantId=${tenantId}` : "";
      const response = await apiFetch<{
        statuses: ActivationStatus[];
        history: ActivationHistoryEntry[];
      }>(`/api/connectivity/activation${query}`);

      setStatuses(response.statuses || []);
      setHistory(response.history || []);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load activation status"
      );
    } finally {
      setLoading(false);
    }
  }, [tenantId]);

  useEffect(() => {
    if (!initialStatuses) {
      fetchStatuses();
    }
  }, [fetchStatuses, initialStatuses]);

  // Filter by state
  const filteredStatuses = useMemo(() => {
    if (filterState === "all") return statuses;
    return statuses.filter((s) => s.state === filterState);
  }, [statuses, filterState]);

  // Stats
  const stats = useMemo(() => {
    const active = statuses.filter((s) => isActive(s.state)).length;
    const pending = statuses.filter(
      (s) =>
        !isTerminal(s.state) && !isActive(s.state)
    ).length;
    const failed = statuses.filter((s) => s.state === "failed").length;
    const deactivated = statuses.filter(
      (s) => s.state === "deactivated"
    ).length;
    return { active, pending, failed, deactivated, total: statuses.length };
  }, [statuses]);

  // Actions
  const handleActivate = useCallback(
    async (connectorId: string) => {
      try {
        await apiFetch("/api/connectivity/activation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "activate",
            connectorId,
            tenantId,
          }),
        });
        await fetchStatuses();
        onActivationComplete?.(connectorId);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Activation failed"
        );
      }
    },
    [tenantId, fetchStatuses, onActivationComplete]
  );

  const handleDeactivate = useCallback(
    async (connectorId: string) => {
      try {
        await apiFetch("/api/connectivity/activation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "deactivate",
            connectorId,
            tenantId,
          }),
        });
        onDeactivationComplete?.(connectorId);
        await fetchStatuses();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Deactivation failed"
        );
      }
    },
    [tenantId, fetchStatuses, onDeactivationComplete]
  );

  const handleGrantConsent = useCallback(
    async (connectorId: string) => {
      try {
        await apiFetch("/api/connectivity/activation/consent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ connectorId, tenantId }),
        });
        await fetchStatuses();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Consent grant failed"
        );
      }
    },
    [tenantId, fetchStatuses]
  );

  const handleRetry = useCallback(
    async (connectorId: string) => {
      try {
        await apiFetch("/api/connectivity/activation/retry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ connectorId, tenantId }),
        });
        await fetchStatuses();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Retry failed"
        );
      }
    },
    [tenantId, fetchStatuses]
  );

  // ── Loading state ──
  if (loading) {
    return (
      <div
        className={cn(
          "flex items-center justify-center p-12",
          className
        )}
      >
        <Loader2 className="w-6 h-6 animate-spin text-[var(--iw-accent)]" />
      </div>
    );
  }

  // ── Error state ──
  if (error && statuses.length === 0) {
    return (
      <div className={cn("p-6 text-center", className)}>
        <AlertTriangle className="w-6 h-6 mx-auto mb-2 text-[var(--iw-red)]" />
        <p className="text-sm text-[var(--iw-text-muted)]">{error}</p>
        <button
          onClick={fetchStatuses}
          className="mt-3 text-xs text-[var(--iw-accent)] hover:underline"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {/* Global error toast */}
      {error && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span className="flex-1">{error}</span>
          <button
            onClick={() => setError(null)}
            className="text-red-400 hover:text-red-600"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Stats bar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--iw-paper-warm)] border border-[var(--iw-rule-light)]">
          <Zap className="w-3.5 h-3.5 text-[var(--iw-accent)]" />
          <span className="text-xs font-medium text-[var(--iw-text-strong)]">
            {stats.active}
          </span>
          <span className="text-[10px] text-[var(--iw-text-muted)]">active</span>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--iw-paper-warm)] border border-[var(--iw-rule-light)]">
          <Clock className="w-3.5 h-3.5 text-amber-500" />
          <span className="text-xs font-medium text-[var(--iw-text-strong)]">
            {stats.pending}
          </span>
          <span className="text-[10px] text-[var(--iw-text-muted)]">
            in progress
          </span>
        </div>
        {stats.failed > 0 && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-red-50 border border-red-200">
            <AlertTriangle className="w-3.5 h-3.5 text-[var(--iw-red)]" />
            <span className="text-xs font-medium text-red-700">
              {stats.failed}
            </span>
            <span className="text-[10px] text-red-500">failed</span>
          </div>
        )}

        {/* Filter */}
        <div className="ml-auto flex items-center gap-1">
          {(["all", "active", "consent_required", "binding", "hydrating", "failed"] as const).map(
            (f) => (
              <button
                key={f}
                onClick={() => setFilterState(f)}
                className={cn(
                  "px-2 py-0.5 text-[10px] font-medium rounded-md transition-colors",
                  filterState === f
                    ? "bg-[var(--iw-forest)] text-white"
                    : "text-[var(--iw-text-muted)] hover:bg-[var(--iw-paper-deep)]"
                )}
              >
                {f === "all" ? "All" : STATE_META[f]?.label || f}
              </button>
            )
          )}
        </div>
      </div>

      {/* Activation cards */}
      <div className="space-y-3">
        {filteredStatuses.length === 0 ? (
          <div className="py-12 text-center">
            <Zap className="w-8 h-8 mx-auto mb-2 text-[var(--iw-text-faint)]" />
            <p className="text-sm text-[var(--iw-text-muted)]">
              {filterState === "all"
                ? "No connectors to activate"
                : `No connectors in ${STATE_META[filterState as ActivationState]?.label || filterState} state`}
            </p>
          </div>
        ) : (
          filteredStatuses.map((status) => (
            <ActivationCard
              key={status.connector.id}
              status={status}
              onActivate={() => handleActivate(status.connector.id)}
              onDeactivate={() => handleDeactivate(status.connector.id)}
              onGrantConsent={() =>
                handleGrantConsent(status.connector.id)
              }
              onRetry={() => handleRetry(status.connector.id)}
            />
          ))
        )}
      </div>

      {/* History */}
      <HistoryPanel
        history={history}
        expanded={showHistory}
        onToggle={() => setShowHistory(!showHistory)}
      />

      {/* Refresh */}
      <div className="flex justify-end">
        <button
          onClick={fetchStatuses}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs text-[var(--iw-text-muted)] hover:text-[var(--iw-text-strong)] hover:bg-[var(--iw-paper-deep)] rounded-md transition-colors"
        >
          <RefreshCw className="w-3 h-3" />
          Refresh
        </button>
      </div>
    </div>
  );
}

export default ActivationManager;
