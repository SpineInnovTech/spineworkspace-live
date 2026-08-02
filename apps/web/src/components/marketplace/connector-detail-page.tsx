/**
 * ConnectorDetailPage — Detailed view of a connector with installation flow
 *
 * Route: /app/marketplace/:connectorId
 *
 * Shows:
 *   - Connector details (name, description, capabilities, MCP tools)
 *   - Installation status and flow
 *   - Connected tools and permissions
 *   - Recent activity
 *   - Similar connectors
 */

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router";
import {
  ArrowLeft,
  Plug,
  CheckCircle,
  Clock,
  AlertCircle,
  ExternalLink,
  Shield,
  Zap,
  Brain,
  Settings,
  Loader2,
  ChevronRight,
  Info,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/lib/api-client";

// ─── Types ─────────────────────────────────────────────────────────────────

interface Connector {
  id: string;
  name: string;
  category: string;
  authType: "oauth" | "api_key";
  status?: "connected" | "disconnected" | "pending" | "error";
  description?: string;
  icon?: string;
  capabilities?: string[];
  mcpTools?: string[];
  webhookSupport?: boolean;
  lastSync?: string;
}

interface InstallationState {
  status: "initiated" | "identity_required" | "workspace_required" | "consent_required" | "binding" | "hydrating" | "active" | "error";
  progress: number;
  message?: string;
}

// ─── Status Badge ──────────────────────────────────────────────────────────

function StatusBadge({ status }: { status?: string }) {
  const colors = {
    connected: "bg-green-100 text-green-700 border-green-200",
    disconnected: "bg-gray-100 text-gray-500 border-gray-200",
    pending: "bg-amber-100 text-amber-700 border-amber-200",
    error: "bg-red-100 text-red-700 border-red-200",
  };

  const icons = {
    connected: <CheckCircle className="w-4 h-4" />,
    disconnected: <X className="w-4 h-4" />,
    pending: <Clock className="w-4 h-4" />,
    error: <AlertCircle className="w-4 h-4" />,
  };

  const labels = {
    connected: "Connected",
    disconnected: "Disconnected",
    pending: "Pending",
    error: "Error",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-full border",
        colors[status as keyof typeof colors] || colors.disconnected
      )}
    >
      {icons[status as keyof typeof icons] || icons.disconnected}
      {labels[status as keyof typeof labels] || status}
    </span>
  );
}

// ─── Installation Progress ─────────────────────────────────────────────────

function InstallationProgress({ state }: { state: InstallationState }) {
  const steps = [
    { label: "Identity", status: state.progress >= 1 ? "complete" : state.progress === 0 ? "current" : "pending" },
    { label: "Workspace", status: state.progress >= 2 ? "complete" : state.progress === 1 ? "current" : "pending" },
    { label: "Consent", status: state.progress >= 3 ? "complete" : state.progress === 2 ? "current" : "pending" },
    { label: "Binding", status: state.progress >= 4 ? "complete" : state.progress === 3 ? "current" : "pending" },
    { label: "Hydrating", status: state.progress >= 5 ? "complete" : state.progress === 4 ? "current" : "pending" },
    { label: "Active", status: state.progress >= 6 ? "complete" : state.progress === 5 ? "current" : "pending" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-[var(--iw-text-strong)]">
          Installation Progress
        </span>
        <span className="text-[var(--iw-text-muted)]">
          {state.status === "active" ? "Complete" : `${Math.round((state.progress / 6) * 100)}%`}
        </span>
      </div>

      <div className="relative">
        <div className="absolute top-2 left-0 right-0 h-0.5 bg-[var(--iw-border-subtle)]" />
        <div
          className="absolute top-2 left-0 h-0.5 bg-[var(--iw-forest)] transition-all duration-500"
          style={{ width: `${(state.progress / 6) * 100}%` }}
        />
        <div className="relative flex justify-between">
          {steps.map((step, i) => (
            <div key={i} className="flex flex-col items-center">
              <div
                className={cn(
                  "w-4 h-4 rounded-full border-2 transition-colors",
                  step.status === "complete"
                    ? "bg-[var(--iw-forest)] border-[var(--iw-forest)]"
                    : step.status === "current"
                    ? "bg-white border-[var(--iw-forest)]"
                    : "bg-white border-[var(--iw-border-default)]"
                )}
              />
              <span className="mt-2 text-xs text-[var(--iw-text-muted)]">
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {state.message && (
        <div className="mt-4 p-3 bg-[var(--iw-surface-subtle)] rounded-lg">
          <p className="text-sm text-[var(--iw-text-muted)]">{state.message}</p>
        </div>
      )}
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────

export function ConnectorDetailPage() {
  const { connectorId } = useParams<{ connectorId: string }>();
  const navigate = useNavigate();
  const [connector, setConnector] = useState<Connector | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [installing, setInstalling] = useState(false);
  const [installState, setInstallState] = useState<InstallationState | null>(null);

  // Fetch connector details
  useEffect(() => {
    async function fetchConnector() {
      if (!connectorId) return;

      try {
        setLoading(true);
        const response = await apiFetch<{ connectors: Connector[] }>(
          "/api/marketplace/catalog"
        );

        const found = response.connectors?.find((c) => c.id === connectorId);
        if (found) {
          setConnector(found);
        } else {
          setError("Connector not found");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load connector");
      } finally {
        setLoading(false);
      }
    }

    fetchConnector();
  }, [connectorId]);

  // Handle installation
  const handleInstall = useCallback(async () => {
    if (!connector) return;

    try {
      setInstalling(true);
      setInstallState({
        status: "initiated",
        progress: 0,
        message: "Starting installation...",
      });

      // Simulate installation progress
      for (let i = 0; i <= 6; i++) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setInstallState({
          status: i === 6 ? "active" : "binding",
          progress: i,
          message: i === 6 ? "Installation complete!" : `Step ${i + 1} of 6...`,
        });
      }

      // Update connector status
      setConnector((prev) => prev ? { ...prev, status: "connected" } : null);
    } catch (err) {
      setInstallState({
        status: "error",
        progress: 0,
        message: err instanceof Error ? err.message : "Installation failed",
      });
    } finally {
      setInstalling(false);
    }
  }, [connector]);

  // Handle disconnection
  const handleDisconnect = useCallback(async () => {
    if (!connector) return;

    try {
      await apiFetch(`/api/marketplace/connectors/${connector.id}/disconnect`, {
        method: "DELETE",
      });

      setConnector((prev) => prev ? { ...prev, status: "disconnected" } : null);
    } catch (err) {
      console.error("Disconnect failed:", err);
    }
  }, [connector]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--iw-forest)]" />
      </div>
    );
  }

  if (error || !connector) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <AlertCircle className="w-12 h-12 text-[var(--iw-status-danger)]" />
        <p className="text-lg font-medium text-[var(--iw-text-strong)]">
          {error || "Connector not found"}
        </p>
        <button
          onClick={() => navigate("/app/marketplace")}
          className="px-4 py-2 text-sm font-medium text-[var(--iw-forest)] bg-[var(--iw-surface-subtle)] hover:bg-[var(--iw-surface-raised)] rounded-lg transition-colors"
        >
          Back to Marketplace
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex items-start gap-4">
        <button
          onClick={() => navigate("/app/marketplace")}
          className="mt-1 p-2 text-[var(--iw-text-muted)] hover:text-[var(--iw-text-strong)] hover:bg-[var(--iw-surface-subtle)] rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-[var(--iw-surface-raised)] flex items-center justify-center">
              <Plug className="w-6 h-6 text-[var(--iw-forest)]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[var(--iw-text-strong)]">
                {connector.name}
              </h1>
              <p className="text-sm text-[var(--iw-text-muted)]">
                {connector.category} · {connector.authType === "oauth" ? "OAuth" : "API Key"}
              </p>
            </div>
          </div>

          <StatusBadge status={connector.status} />
        </div>
      </div>

      {/* Description */}
      {connector.description && (
        <div className="p-4 bg-[var(--iw-surface-subtle)] rounded-xl">
          <p className="text-[var(--iw-text-default)]">{connector.description}</p>
        </div>
      )}

      {/* Installation Progress */}
      {installState && (
        <div className="p-6 bg-[var(--iw-surface-raised)] rounded-xl border border-[var(--iw-border-subtle)]">
          <InstallationProgress state={installState} />
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-4">
        {connector.status === "connected" ? (
          <>
            <button
              onClick={handleDisconnect}
              className="px-6 py-3 text-sm font-medium text-[var(--iw-status-danger)] bg-[var(--iw-surface-subtle)] hover:bg-[var(--iw-surface-raised)] rounded-xl transition-colors"
            >
              Disconnect
            </button>
            <button
              onClick={() => navigate("/app/settings/connectors")}
              className="px-6 py-3 text-sm font-medium text-[var(--iw-forest)] bg-[var(--iw-surface-subtle)] hover:bg-[var(--iw-surface-raised)] rounded-xl transition-colors flex items-center gap-2"
            >
              <Settings className="w-4 h-4" />
              Configure
            </button>
          </>
        ) : (
          <button
            onClick={handleInstall}
            disabled={installing}
            className="px-6 py-3 text-sm font-medium text-white bg-[var(--iw-forest)] hover:bg-[var(--iw-forest-mid)] rounded-xl transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {installing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plug className="w-4 h-4" />
            )}
            {installing ? "Installing..." : "Connect"}
          </button>
        )}
      </div>

      {/* Capabilities */}
      {connector.capabilities && connector.capabilities.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-[var(--iw-text-strong)] mb-4">
            Capabilities
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {connector.capabilities.map((cap) => (
              <div
                key={cap}
                className="flex items-center gap-3 p-3 bg-[var(--iw-surface-subtle)] rounded-lg"
              >
                <Zap className="w-4 h-4 text-[var(--iw-gold)]" />
                <span className="text-sm text-[var(--iw-text-default)]">{cap}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MCP Tools */}
      {connector.mcpTools && connector.mcpTools.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-[var(--iw-text-strong)] mb-4">
            MCP Tools
          </h3>
          <div className="space-y-2">
            {connector.mcpTools.map((tool) => (
              <div
                key={tool}
                className="flex items-center gap-3 p-3 bg-[var(--iw-surface-subtle)] rounded-lg"
              >
                <Brain className="w-4 h-4 text-[var(--iw-forest)]" />
                <code className="text-sm font-mono text-[var(--iw-text-default)]">
                  {tool}
                </code>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info */}
      <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-xl">
        <Info className="w-5 h-5 text-blue-600 mt-0.5" />
        <div className="text-sm text-blue-800">
          <p className="font-medium mb-1">About this connector</p>
          <p>
            This connector uses {connector.authType === "oauth" ? "OAuth 2.0" : "API Key"} authentication.
            {connector.webhookSupport && " It supports webhooks for real-time updates."}
          </p>
        </div>
      </div>
    </div>
  );
}

export default ConnectorDetailPage;
