/**
 * ConnectorTray — Unified sidebar showing connected tools and their status.
 *
 * Renders inside WorkspaceShellNew as a collapsible sidebar section.
 * Shows:
 *   - Connected connectors with status badges
 *   - Available connectors from marketplace
 *   - Quick connect/disconnect actions
 *   - MCP tool availability
 *
 * Uses Platform client for all data access.
 * Follows design system: Forest · Paper · Combo tokens.
 */

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Plug,
  PlugZap,
  Search,
  ChevronDown,
  ChevronRight,
  CheckCircle,
  Clock,
  AlertCircle,
  ExternalLink,
  Settings,
  Plus,
  Loader2,
  X,
  Zap,
  Shield,
  Brain,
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
  icon?: string;
  lastSync?: string;
  mcpTools?: string[];
  capabilities?: string[];
}

interface ConnectorTrayProps {
  /** Compact mode for sidebar embedding */
  compact?: boolean;
  /** Called when user clicks "Add Connector" */
  onAddConnector?: () => void;
  /** Called when user clicks a connector */
  onConnectorClick?: (connector: Connector) => void;
  /** Called to open full marketplace */
  onOpenMarketplace?: () => void;
  className?: string;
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
    connected: <CheckCircle className="w-3 h-3" />,
    disconnected: <X className="w-3 h-3" />,
    pending: <Clock className="w-3 h-3" />,
    error: <AlertCircle className="w-3 h-3" />,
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
        "inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full border",
        colors[status as keyof typeof colors] || colors.disconnected
      )}
    >
      {icons[status as keyof typeof icons] || icons.disconnected}
      {labels[status as keyof typeof labels] || status}
    </span>
  );
}

// ─── Connector Item ────────────────────────────────────────────────────────

function ConnectorItem({
  connector,
  onClick,
  compact = false,
}: {
  connector: Connector;
  onClick?: () => void;
  compact?: boolean;
}) {
  const categoryColors: Record<string, string> = {
    CRM: "text-blue-600",
    TASK: "text-purple-600",
    WORKSPACE: "text-green-600",
    COMMUNICATION: "text-orange-600",
    ANALYTICS: "text-cyan-600",
    OTHER: "text-gray-600",
  };

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 p-2 rounded-lg hover:bg-[var(--iw-surface-subtle)] transition-colors text-left",
        compact && "p-1.5"
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--iw-surface-raised)]",
          categoryColors[connector.category] || "text-gray-600"
        )}
      >
        <Plug className="w-4 h-4" />
      </div>

      {!compact && (
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-[var(--iw-text-strong)] truncate">
            {connector.name}
          </div>
          <div className="text-xs text-[var(--iw-text-muted)] truncate">
            {connector.category} · {connector.authType === "oauth" ? "OAuth" : "API Key"}
          </div>
        </div>
      )}

      <StatusBadge status={connector.status} />
    </button>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────

export function ConnectorTray({
  compact = false,
  onAddConnector,
  onConnectorClick,
  onOpenMarketplace,
  className,
}: ConnectorTrayProps) {
  const [connectors, setConnectors] = useState<Connector[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(["CRM", "TASK", "WORKSPACE"])
  );

  // Fetch connectors from catalog API
  useEffect(() => {
    async function fetchConnectors() {
      try {
        setLoading(true);
        const response = await apiFetch<{
          connectors: Array<{
            id: string;
            name: string;
            category: string;
            authType: "oauth" | "api_key";
            status?: string;
            mcpTools?: string[];
          }>;
        }>("/api/marketplace/catalog");

        // Transform to local type
        const mapped: Connector[] = (response.connectors || []).map((c) => ({
          id: c.id,
          name: c.name,
          category: c.category,
          authType: c.authType,
          status: (c.status as Connector["status"]) || "disconnected",
          mcpTools: c.mcpTools,
        }));

        setConnectors(mapped);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load connectors");
      } finally {
        setLoading(false);
      }
    }

    fetchConnectors();
  }, []);

  // Filter by search
  const filteredConnectors = useMemo(() => {
    if (!searchQuery) return connectors;
    const q = searchQuery.toLowerCase();
    return connectors.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }, [connectors, searchQuery]);

  // Group by category
  const groupedConnectors = useMemo(() => {
    const groups: Record<string, Connector[]> = {};
    for (const connector of filteredConnectors) {
      const cat = connector.category || "OTHER";
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(connector);
    }
    return groups;
  }, [filteredConnectors]);

  // Connected count
  const connectedCount = connectors.filter((c) => c.status === "connected").length;

  // Toggle category expansion
  const toggleCategory = useCallback((category: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  }, []);

  if (loading) {
    return (
      <div className={cn("flex items-center justify-center p-4", className)}>
        <Loader2 className="w-5 h-5 animate-spin text-[var(--iw-forest)]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn("p-4 text-center", className)}>
        <AlertCircle className="w-5 h-5 mx-auto mb-2 text-[var(--iw-status-danger)]" />
        <p className="text-sm text-[var(--iw-text-muted)]">{error}</p>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-[var(--iw-border-subtle)]">
        <div className="flex items-center gap-2">
          <PlugZap className="w-4 h-4 text-[var(--iw-forest)]" />
          {!compact && (
            <span className="text-sm font-medium text-[var(--iw-text-strong)]">
              Connected Tools
            </span>
          )}
        </div>
        {connectedCount > 0 && (
          <span className="text-xs text-[var(--iw-text-muted)]">
            {connectedCount} active
          </span>
        )}
      </div>

      {/* Search */}
      {!compact && (
        <div className="p-2">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--iw-text-faint)]" />
            <input
              type="text"
              placeholder="Search connectors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-sm bg-[var(--iw-surface-subtle)] border border-[var(--iw-border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--iw-forest-bright)] focus:border-transparent placeholder:text-[var(--iw-text-faint)]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--iw-text-faint)] hover:text-[var(--iw-text-muted)]"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Connector List */}
      <div className="flex-1 overflow-y-auto p-2">
        {Object.entries(groupedConnectors).length === 0 ? (
          <div className="text-center py-8">
            <Plug className="w-8 h-8 mx-auto mb-2 text-[var(--iw-text-faint)]" />
            <p className="text-sm text-[var(--iw-text-muted)]">No connectors found</p>
          </div>
        ) : (
          Object.entries(groupedConnectors).map(([category, items]) => (
            <div key={category} className="mb-2">
              {/* Category Header */}
              <button
                onClick={() => toggleCategory(category)}
                className="w-full flex items-center gap-2 px-2 py-1.5 text-xs font-medium text-[var(--iw-text-muted)] hover:text-[var(--iw-text-strong)] transition-colors"
              >
                {expandedCategories.has(category) ? (
                  <ChevronDown className="w-3 h-3" />
                ) : (
                  <ChevronRight className="w-3 h-3" />
                )}
                {category}
                <span className="ml-auto text-[var(--iw-text-faint)]">
                  {items.length}
                </span>
              </button>

              {/* Category Items */}
              {expandedCategories.has(category) && (
                <div className="space-y-0.5">
                  {items.map((connector) => (
                    <ConnectorItem
                      key={connector.id}
                      connector={connector}
                      compact={compact}
                      onClick={() => onConnectorClick?.(connector)}
                    />
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Footer Actions */}
      <div className="p-2 border-t border-[var(--iw-border-subtle)]">
        <button
          onClick={onAddConnector || onOpenMarketplace}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-[var(--iw-forest)] bg-[var(--iw-surface-subtle)] hover:bg-[var(--iw-surface-raised)] rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          {compact ? "Add" : "Add Connector"}
        </button>

        {!compact && onOpenMarketplace && (
          <button
            onClick={onOpenMarketplace}
            className="w-full flex items-center justify-center gap-2 px-3 py-1.5 mt-1 text-xs text-[var(--iw-text-muted)] hover:text-[var(--iw-text-strong)] transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            Open Marketplace
          </button>
        )}
      </div>
    </div>
  );
}

export default ConnectorTray;
