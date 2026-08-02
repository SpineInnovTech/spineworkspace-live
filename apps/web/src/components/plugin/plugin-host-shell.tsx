"use client";

/**
 * PluginHostShell — Minimal embedded control surface for the IW-Spine-Network Plugin.
 *
 * Renders inside a host sandbox iframe (e.g. ChatGPT plugin App UI).
 * The host (ChatGPT) remains the conversational and agent controller;
 * this shell is a focused, controlled interface for IW tool interaction.
 *
 * CSP-like constraints enforced in-code:
 *   - No access to parent DOM, cookies, localStorage, sessionStorage.
 *   - Communication with host is via postMessage only.
 *   - Approval is enforced server-side by the Gateway — this UI captures
 *     user intent and posts it; the Gateway validates and mints the token.
 *
 * State machine (installation lifecycle):
 *   initiated → identity_required → workspace_required → consent_required →
 *   binding → hydrating → active
 *
 * @see docs/architecture/IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md
 */

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/lib/api-client";

// ─── Types ──────────────────────────────────────────────────────────────────

/** Installation lifecycle state — maps to the Gateway-managed install state machine. */
export type InstallationState =
  | "initiated"
  | "identity_required"
  | "workspace_required"
  | "consent_required"
  | "binding"
  | "hydrating"
  | "active"
  | "error";

/** A Twin proposal surfaced to the user for approval. */
export interface TwinProposal {
  id: string;
  title: string;
  description: string;
  affected_systems: string[];
  risk_level: "low" | "medium" | "high";
  created_at: string;
}

/** Active context reference — the work currently in focus. */
export interface ActiveContext {
  entity_type?: string;
  entity_id?: string;
  entity_name?: string;
  domain?: string;
  department?: string;
}

/** Installation record from the marketplace API. */
interface MarketplaceInstall {
  id: string;
  tenant_id: string;
  marketplace_app_id: string;
  connection_id?: string;
  status: "installed" | "pending" | "failed" | "removed";
  config: Record<string, unknown>;
  installed_by?: string;
  created_at: string;
  updated_at: string;
}

/** Host ↔ Plugin postMessage envelope. */
interface PluginMessage {
  type: string;
  payload?: Record<string, unknown>;
  requestId?: string;
}

/** Props for PluginHostShell. */
export interface PluginHostShellProps {
  /** Marketplace app ID for the IW-Spine-Network Plugin. */
  appId?: string;
  /** Tenant slug — resolved by Gateway after identity hand-off. */
  tenantSlug?: string;
  /** User actor ID from the host OAuth hand-off. */
  actorId?: string;
  /** Optional className for the root container. */
  className?: string;
}

// ─── Constants ──────────────────────────────────────────────────────────────

const INSTALLATION_API = "/api/v1/marketplace/installations";
const HOST_MESSAGE_ORIGIN = "*"; // In production, lock to the host origin.

/** Ordered lifecycle states for progress tracking. */
const STATE_ORDER: InstallationState[] = [
  "initiated",
  "identity_required",
  "workspace_required",
  "consent_required",
  "binding",
  "hydrating",
  "active",
];

// ─── Helpers ────────────────────────────────────────────────────────────────

/**
 * Detect whether the current window is inside an iframe.
 * In a host sandbox (ChatGPT plugin App UI), window.parent !== window.
 */
function isIframe(): boolean {
  try {
    return window.parent !== window;
  } catch {
    // Cross-origin iframe — we're sandboxed, which is expected.
    return true;
  }
}

/**
 * Post a message to the host window (ChatGPT or other host).
 * Respects CSP — no DOM access, only postMessage.
 */
function postToHost(message: PluginMessage): void {
  try {
    window.parent.postMessage(message, HOST_MESSAGE_ORIGIN);
  } catch {
    // Host window unreachable — degrade gracefully.
    console.warn("[PluginHostShell] Could not post message to host.");
  }
}

/** Human-readable label for each installation state. */
function stateLabel(state: InstallationState): string {
  const labels: Record<InstallationState, string> = {
    initiated: "Initializing",
    identity_required: "Sign in required",
    workspace_required: "Select workspace",
    consent_required: "Review permissions",
    binding: "Connecting",
    hydrating: "Loading context",
    active: "Active",
    error: "Error",
  };
  return labels[state] ?? state;
}

/** Color class for risk level badges. */
function riskColor(level: TwinProposal["risk_level"]): string {
  switch (level) {
    case "low":
      return "bg-[var(--iw-forest-bright)]/10 text-[var(--iw-forest-bright)]";
    case "medium":
      return "bg-[var(--iw-gold-pale)] text-[var(--iw-gold)]";
    case "high":
      return "bg-[var(--iw-red-pale)] text-[var(--iw-red)]";
  }
}

// ─── Sub-components ─────────────────────────────────────────────────────────

/** Minimal progress indicator for the installation lifecycle. */
function LifecycleProgress({ current }: { current: InstallationState }) {
  const currentIdx = STATE_ORDER.indexOf(current);
  if (currentIdx < 0) return null;

  return (
    <div className="flex items-center gap-1.5 w-full" role="progressbar" aria-valuenow={currentIdx} aria-valuemax={STATE_ORDER.length - 1}>
      {STATE_ORDER.map((state, i) => {
        const isComplete = i < currentIdx;
        const isCurrent = i === currentIdx;
        return (
          <div
            key={state}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors duration-300",
              isComplete
                ? "bg-[var(--iw-forest-bright)]"
                : isCurrent
                  ? "bg-[var(--iw-forest-mid)]"
                  : "bg-[var(--iw-rule-light)]"
            )}
            title={stateLabel(state)}
          />
        );
      })}
    </div>
  );
}

/** Active context display — shows the current work in focus. */
function ActiveContextDisplay({ context }: { context: ActiveContext | null }) {
  if (!context) {
    return (
      <div className="text-xs text-[var(--iw-text-faint)] italic">
        No active context
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--iw-forest-bright)]" />
      <span className="text-[var(--iw-text-muted)]">
        {context.entity_type && (
          <span className="font-medium text-[var(--iw-text-strong)]">
            {context.entity_type}
          </span>
        )}
        {context.entity_name && (
          <span className="ml-1 text-[var(--iw-text-default)]">
            {context.entity_name}
          </span>
        )}
        {context.domain && (
          <span className="ml-1.5 text-[var(--iw-text-faint)]">
            {context.domain}
          </span>
        )}
      </span>
    </div>
  );
}

/** A single Twin proposal card with approve/reject actions. */
function ProposalCard({
  proposal,
  onApprove,
  onReject,
  disabled,
}: {
  proposal: TwinProposal;
  onApprove: (id: string) => void; // eslint-disable-line no-unused-vars -- type annotation parameter
  onReject: (id: string) => void; // eslint-disable-line no-unused-vars -- type annotation parameter
  disabled?: boolean;
}) {
  return (
    <div className="border border-[var(--iw-rule-light)] rounded-lg p-3 bg-[var(--iw-surface-raised)]">
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <h4 className="text-sm font-medium text-[var(--iw-text-strong)] leading-tight">
          {proposal.title}
        </h4>
        <span className={cn("text-[10px] font-bold uppercase px-1.5 py-0.5 rounded", riskColor(proposal.risk_level))}>
          {proposal.risk_level}
        </span>
      </div>
      <p className="text-xs text-[var(--iw-text-muted)] mb-2 leading-relaxed">
        {proposal.description}
      </p>
      {proposal.affected_systems.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2.5">
          {proposal.affected_systems.map((sys) => (
            <span
              key={sys}
              className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--iw-paper-warm)] text-[var(--iw-text-muted)] border border-[var(--iw-rule-light)]"
            >
              {sys}
            </span>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <button
          onClick={() => onApprove(proposal.id)}
          disabled={disabled}
          className={cn(
            "flex-1 text-xs font-medium py-1.5 px-3 rounded-md transition-colors",
            "bg-[var(--iw-forest)] text-[var(--iw-text-inverse)] hover:bg-[var(--iw-forest-mid)]",
            "disabled:opacity-50 disabled:cursor-not-allowed"
          )}
        >
          Approve
        </button>
        <button
          onClick={() => onReject(proposal.id)}
          disabled={disabled}
          className={cn(
            "flex-1 text-xs font-medium py-1.5 px-3 rounded-md transition-colors",
            "bg-[var(--iw-surface-default)] text-[var(--iw-text-muted)] border border-[var(--iw-rule-light)]",
            "hover:bg-[var(--iw-surface-subtle)]",
            "disabled:opacity-50 disabled:cursor-not-allowed"
          )}
        >
          Reject
        </button>
      </div>
    </div>
  );
}

/** Error display with retry. */
function ErrorDisplay({ error, onRetry }: { error: string; onRetry?: () => void }) {
  return (
    <div className="text-center py-4">
      <div className="text-xs text-[var(--iw-red)] mb-2">{error}</div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="text-xs text-[var(--iw-forest-mid)] underline hover:text-[var(--iw-forest-bright)]"
        >
          Retry
        </button>
      )}
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────────────────────

/**
 * PluginHostShell
 *
 * Minimal embedded control surface for the IW-Spine-Network Plugin.
 * Designed to render inside a host sandbox iframe (ChatGPT plugin App UI).
 *
 * Constraints:
 * - No access to host DOM, cookies, localStorage, sessionStorage.
 * - Approval is enforced server-side by the Gateway.
 * - All host communication is via postMessage.
 * - Uses existing IW design tokens (Paper/Forest) and Tailwind utility classes.
 */
export function PluginHostShell({
  appId = "iw-spine-network",
  tenantSlug,
  actorId,
  className,
}: PluginHostShellProps) {
  // ─── State ──────────────────────────────────────────────────────────────
  const [installState, setInstallState] = useState<InstallationState>("initiated");
  const [install, setInstall] = useState<MarketplaceInstall | null>(null);
  const [activeContext, setActiveContext] = useState<ActiveContext | null>(null);
  const [proposals, setProposals] = useState<TwinProposal[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [inIframe, setInIframe] = useState<boolean>(false);

  const mountedRef = useRef(true);

  // ─── Iframe detection ─────────────────────────────────────────────────
  useEffect(() => {
    setInIframe(isIframe());
  }, []);

  // ─── Cleanup guard ────────────────────────────────────────────────────
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // ─── Host message listener ────────────────────────────────────────────
  // Receives context updates, proposals, and lifecycle signals from the host.
  useEffect(() => {
    function handleMessage(event: MessageEvent<PluginMessage>) {
      if (!mountedRef.current) return;

      // In production, validate event.origin against the known host origin.
      // For now, accept all messages in the sandbox.

      const { type, payload } = event.data ?? {};
      if (!type) return;

      switch (type) {
        case "iw:context:update":
          if (payload && typeof payload === "object") {
            setActiveContext(payload as unknown as ActiveContext);
          }
          break;

        case "iw:proposal:new":
          if (payload && typeof payload === "object") {
            setProposals((prev) => [...prev, payload as unknown as TwinProposal]);
          }
          break;

        case "iw:proposal:dismiss":
          if (payload && typeof payload === "object" && "id" in payload) {
            setProposals((prev) => prev.filter((p) => p.id !== (payload as { id: string }).id));
          }
          break;

        case "iw:install:state":
          if (payload && typeof payload === "object" && "state" in payload) {
            setInstallState((payload as { state: InstallationState }).state);
          }
          break;

        case "iw:install:complete":
          if (payload && typeof payload === "object") {
            setInstall(payload as unknown as MarketplaceInstall);
            setInstallState("active");
          }
          break;

        default:
          // Unknown message type — ignore silently.
          break;
      }
    }

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  // ─── Installation API ─────────────────────────────────────────────────

  /** Trigger or poll installation via the marketplace API. */
  const fetchInstallation = useCallback(async () => {
    if (!tenantSlug) {
      setInstallState("identity_required");
      return;
    }

    try {
      setInstallState("binding");

      // POST to create or resolve the installation.
      const result = await apiFetch<{ install: MarketplaceInstall; connection: unknown }>(
        INSTALLATION_API,
        {
          method: "POST",
          body: {
            tenant_id: tenantSlug,
            marketplace_app_id: appId,
            connection_config: {},
            connection_display_name: appId,
            installed_by: actorId,
          },
        }
      );

      if (!mountedRef.current) return;

      setInstall(result.install);

      if (result.install.status === "installed") {
        setInstallState("hydrating");
        // Hydration phase — the host will push context via postMessage.
        // After context arrives, state transitions to "active".
        setTimeout(() => {
          if (mountedRef.current && installState !== "active") {
            setInstallState("active");
          }
        }, 2000);
      } else if (result.install.status === "pending") {
        setInstallState("consent_required");
      } else {
        setInstallState("error");
        setError(`Installation status: ${result.install.status}`);
      }
    } catch (err) {
      if (!mountedRef.current) return;
      setInstallState("error");
      setError(err instanceof Error ? err.message : "Installation failed");
    }
  }, [tenantSlug, appId, actorId, installState]);

  // ─── Initiation ──────────────────────────────────────────────────────

  useEffect(() => {
    if (installState === "initiated" && tenantSlug) {
      void fetchInstallation();
    }
  }, [installState, tenantSlug, fetchInstallation]);

  // ─── Notify host of state changes ────────────────────────────────────

  useEffect(() => {
    postToHost({
      type: "iw:shell:state",
      payload: { state: installState, appId },
    });
  }, [installState, appId]);

  // ─── Proposal handlers ───────────────────────────────────────────────

  const handleApprove = useCallback(
    (proposalId: string) => {
      // Post approval intent to the host — the Gateway enforces the actual approval.
      postToHost({
        type: "iw:proposal:approve",
        payload: { proposalId, tenantId: tenantSlug },
      });
      // Remove from local list optimistically.
      setProposals((prev) => prev.filter((p) => p.id !== proposalId));
    },
    [tenantSlug]
  );

  const handleReject = useCallback(
    (proposalId: string) => {
      postToHost({
        type: "iw:proposal:reject",
        payload: { proposalId, tenantId: tenantSlug },
      });
      setProposals((prev) => prev.filter((p) => p.id !== proposalId));
    },
    [tenantSlug]
  );

  // ─── Progress calculation ─────────────────────────────────────────────

  const progressPercent = useMemo(() => {
    const idx = STATE_ORDER.indexOf(installState);
    if (idx < 0) return 0;
    return Math.round((idx / (STATE_ORDER.length - 1)) * 100);
  }, [installState]);

  const isTerminal = installState === "active" || installState === "error";

  // ─── Render ──────────────────────────────────────────────────────────

  return (
    <div
      className={cn(
        "flex flex-col h-full min-h-0",
        "bg-[var(--iw-surface-canvas)] text-[var(--iw-text-default)]",
        "font-[var(--font-sans)] text-sm",
        className
      )}
      data-iw-plugin="host-shell"
      data-iw-state={installState}
    >
      {/* ── Header ─────────────────────────────────────────────────── */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-[var(--iw-rule-light)]">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-[var(--iw-forest)] flex items-center justify-center">
            <span className="text-[10px] font-bold text-[var(--iw-text-inverse)]">IW</span>
          </div>
          <span className="text-xs font-medium text-[var(--iw-text-strong)]">
            IW-Spine-Network
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "text-[10px] px-1.5 py-0.5 rounded font-medium",
              installState === "active"
                ? "bg-[var(--iw-forest-bright)]/10 text-[var(--iw-forest-bright)]"
                : installState === "error"
                  ? "bg-[var(--iw-red-pale)] text-[var(--iw-red)]"
                  : "bg-[var(--iw-paper-warm)] text-[var(--iw-text-muted)]"
            )}
          >
            {stateLabel(installState)}
          </span>
          {inIframe && (
            <span className="text-[9px] text-[var(--iw-text-faint)]">iframe</span>
          )}
        </div>
      </header>

      {/* ── Lifecycle progress ──────────────────────────────────────── */}
      {!isTerminal && (
        <div className="px-4 pt-3">
          <LifecycleProgress current={installState} />
          <p className="text-[10px] text-[var(--iw-text-faint)] mt-1">
            {stateLabel(installState)}… {progressPercent}%
          </p>
        </div>
      )}

      {/* ── Content ────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {/* Error state */}
        {installState === "error" && error && (
          <ErrorDisplay error={error} onRetry={fetchInstallation} />
        )}

        {/* Active state — context + proposals */}
        {installState === "active" && (
          <>
            {/* Active context */}
            <section>
              <h3 className="text-[10px] uppercase tracking-wider text-[var(--iw-text-faint)] mb-1.5">
                Active Context
              </h3>
              <ActiveContextDisplay context={activeContext} />
            </section>

            {/* Twin proposals */}
            {proposals.length > 0 && (
              <section>
                <h3 className="text-[10px] uppercase tracking-wider text-[var(--iw-text-faint)] mb-1.5">
                  Twin Proposals ({proposals.length})
                </h3>
                <div className="space-y-2">
                  {proposals.map((proposal) => (
                    <ProposalCard
                      key={proposal.id}
                      proposal={proposal}
                      onApprove={handleApprove}
                      onReject={handleReject}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* No proposals placeholder */}
            {proposals.length === 0 && (
              <div className="text-center py-6">
                <p className="text-xs text-[var(--iw-text-faint)]">
                  No pending proposals. The Twin will surface suggestions as context develops.
                </p>
              </div>
            )}
          </>
        )}

        {/* Binding/hydrating states — minimal status */}
        {(installState === "binding" || installState === "hydrating") && (
          <div className="text-center py-6">
            <div className="inline-block w-5 h-5 border-2 border-[var(--iw-forest-mid)] border-t-transparent rounded-full animate-spin mb-2" />
            <p className="text-xs text-[var(--iw-text-muted)]">
              {installState === "binding"
                ? "Connecting to your workspace…"
                : "Loading context…"}
            </p>
          </div>
        )}

        {/* Pre-active states — informational */}
        {installState === "identity_required" && (
          <div className="text-center py-6">
            <p className="text-xs text-[var(--iw-text-muted)] mb-2">
              Sign in to IntegrateWise to continue.
            </p>
            <p className="text-[10px] text-[var(--iw-text-faint)]">
              The host will handle identity resolution.
            </p>
          </div>
        )}

        {installState === "workspace_required" && (
          <div className="text-center py-6">
            <p className="text-xs text-[var(--iw-text-muted)] mb-2">
              Select a workspace to activate the plugin.
            </p>
            <p className="text-[10px] text-[var(--iw-text-faint)]">
              Each workspace gets an isolated tenant and Spine Network.
            </p>
          </div>
        )}

        {installState === "consent_required" && (
          <div className="text-center py-6">
            <p className="text-xs text-[var(--iw-text-muted)] mb-2">
              Review the requested permissions.
            </p>
            <p className="text-[10px] text-[var(--iw-text-faint)]">
              Approve to allow IW-Spine-Network to access your workspace context.
            </p>
          </div>
        )}
      </div>

      {/* ── Footer ─────────────────────────────────────────────────── */}
      <footer className="px-4 py-2 border-t border-[var(--iw-rule-light)] flex items-center justify-between">
        <span className="text-[9px] text-[var(--iw-text-faint)]">
          IW Platform · {appId}
        </span>
        {install && (
          <span className="text-[9px] text-[var(--iw-text-faint)]">
            {install.id.slice(0, 8)}
          </span>
        )}
      </footer>
    </div>
  );
}

export default PluginHostShell;
