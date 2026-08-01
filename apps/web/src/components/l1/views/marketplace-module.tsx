/**
 * MarketplaceModule — Authenticated workspace marketplace.
 *
 * Route: /app/marketplace
 *
 * Responsibilities:
 *   - Browse all connectors from the catalog API (GET /api/v1/connectors/catalog)
 *   - Display installation status per connector (from D1 marketplace_installations)
 *   - Trigger activation flow through the state machine
 *   - Support search, category filtering, and publication state (preview vs available)
 *
 * This replaces the legacy MarketplacePage that lived inside MarketingShell.
 * It runs inside AppShell → WorkspaceShellNew and has access to the authenticated
 * session, so installation state and activation flows work in-context.
 */

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Search,
  Plug,
  Puzzle,
  Check,
  Loader2,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Zap,
  X,
  Info,
} from "lucide-react";
import { apiFetch, connector as integrationClient } from "@/lib/api-client";

// ─── Types ─────────────────────────────────────────────────────────────────

interface CatalogConnector {
  id: string;
  name: string;
  category: string;
  domain: string;
  authType: "oauth" | "api_key";
  description?: string;
  icon?: string;
  departments?: string[];
  industries?: string[];
  mcpTools?: string[];
  webhookSupport?: boolean;
  connectedAt?: string | null;
  status?: string;
  mechanism?: string;
  /** Publication state: "preview" connectors are hidden from non-admin users. */
  publication?: "preview" | "available";
  capabilities?: {
    auth: boolean;
    webhook: boolean;
    mcp: string[];
  };
}

interface ConnectorCategory {
  id: string;
  label: string;
  icon: React.ReactNode;
  color: string;
  connectors: CatalogConnector[];
}

// ─── Installation States ────────────────────────────────────────────────────
// Matches the state machine from packages/contracts/src/marketplace/installation.ts

type InstallationStatus =
  | "initiated"
  | "identity_required"
  | "workspace_required"
  | "consent_required"
  | "binding"
  | "hydrating"
  | "active"
  | "degraded"
  | "revoked"
  | "failed";

const INSTALLATION_STEPS: InstallationStatus[] = [
  "initiated",
  "identity_required",
  "workspace_required",
  "consent_required",
  "binding",
  "hydrating",
  "active",
];

const INSTALLATION_LABELS: Record<string, string> = {
  initiated: "Initiated",
  identity_required: "Identity Required",
  workspace_required: "Workspace Required",
  consent_required: "Consent Required",
  binding: "Binding",
  hydrating: "Hydrating",
  active: "Active",
  degraded: "Degraded",
  revoked: "Revoked",
  failed: "Failed",
};

function installationStepIndex(status?: string): number {
  if (!status) return -1;
  const idx = INSTALLATION_STEPS.indexOf(status as InstallationStatus);
  return idx >= 0 ? idx : -1;
}

function isConnectorInstalled(connector: CatalogConnector): boolean {
  return (
    connector.status === "active" ||
    connector.status === "operational" ||
    connector.connectedAt != null
  );
}

// ─── Category Metadata ──────────────────────────────────────────────────────

const CATEGORY_META: Record<
  string,
  { label: string; icon: React.ReactNode; color: string }
> = {
  crm: {
    label: "CRM",
    icon: <Plug className="w-4 h-4" />,
    color: "var(--color-primary)",
  },
  accounting: {
    label: "Accounting",
    icon: <Puzzle className="w-4 h-4" />,
    color: "#10B981",
  },
  billing: {
    label: "Billing",
    icon: <Puzzle className="w-4 h-4" />,
    color: "#8B5CF6",
  },
  payments: {
    label: "Payments",
    icon: <Puzzle className="w-4 h-4" />,
    color: "#F59E0B",
  },
  ecommerce: {
    label: "E-Commerce",
    icon: <Puzzle className="w-4 h-4" />,
    color: "#EC4899",
  },
  analytics: {
    label: "Analytics",
    icon: <Puzzle className="w-4 h-4" />,
    color: "#06B6D4",
  },
  docs: {
    label: "Documents",
    icon: <Puzzle className="w-4 h-4" />,
    color: "#84CC16",
  },
  storage: {
    label: "Storage",
    icon: <Puzzle className="w-4 h-4" />,
    color: "#F97316",
  },
  communication: {
    label: "Communication",
    icon: <Puzzle className="w-4 h-4" />,
    color: "#EF4444",
  },
  support: {
    label: "Support",
    icon: <Puzzle className="w-4 h-4" />,
    color: "#14B8A6",
  },
  productivity: {
    label: "Productivity",
    icon: <Puzzle className="w-4 h-4" />,
    color: "#A855F7",
  },
  project_management: {
    label: "Project Management",
    icon: <Puzzle className="w-4 h-4" />,
    color: "#6366F1",
  },
  source_control: {
    label: "Source Control",
    icon: <Puzzle className="w-4 h-4" />,
    color: "#64748B",
  },
  marketing: {
    label: "Marketing",
    icon: <Puzzle className="w-4 h-4" />,
    color: "#D946EF",
  },
  llm: {
    label: "AI / LLM",
    icon: <Puzzle className="w-4 h-4" />,
    color: "#0EA5E9",
  },
  other: {
    label: "Other",
    icon: <Puzzle className="w-4 h-4" />,
    color: "#71717a",
  },
};

// ─── Connector Logo Helper ──────────────────────────────────────────────────

const CONNECTOR_LOGOS: Record<string, { slug: string; color?: string }> = {
  salesforce: { slug: "salesforce", color: "00A1E0" },
  hubspot: { slug: "hubspot", color: "FF7A59" },
  slack: { slug: "slack", color: "4A154B" },
  github: { slug: "github", color: "181717" },
  notion: { slug: "notion", color: "000000" },
  jira: { slug: "jira", color: "0052CC" },
  linear: { slug: "linear", color: "5E6AD2" },
  stripe: { slug: "stripe", color: "635BFF" },
  shopify: { slug: "shopify", color: "96BF48" },
  zendesk: { slug: "zendesk", color: "03363D" },
  "google-drive": { slug: "googledrive", color: "4285F4" },
  "google-calendar": { slug: "googlecalendar", color: "4285F4" },
  gmail: { slug: "gmail", color: "EA4335" },
  openai: { slug: "openai", color: "10A37F" },
  anthropic: { slug: "anthropic", color: "D4A574" },
  perplexity: { slug: "perplexity", color: "20B8CD" },
  kimi: { slug: "moonshot", color: "000000" },
};

const LOGO_FALLBACK =
  "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect fill='%23f4f4f5' width='100' height='100' rx='20'/><text x='50' y='60' text-anchor='middle' fill='%2371717a' font-size='32'>🔌</text></svg>";

function getConnectorLogo(connectorId: string): string {
  const logo = CONNECTOR_LOGOS[connectorId];
  if (logo) {
    return `https://cdn.simpleicons.org/${logo.slug}${logo.color ? `/${logo.color}` : ""}`;
  }
  return `https://cdn.simpleicons.org/plug/666666`;
}

// ─── UI Sub-components ──────────────────────────────────────────────────────

function StatusBadge({ status }: { status?: string }) {
  if (!status || status === "not_installed") {
    return (
      <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border">
        Not installed
      </span>
    );
  }

  const stepIdx = installationStepIndex(status);
  const isTerminalActive = status === "active" || status === "operational";
  const isTerminalFailed =
    status === "failed" || status === "degraded" || status === "revoked";
  const isMidflow = stepIdx >= 0 && !isTerminalActive && !isTerminalFailed;

  const classes = isTerminalActive
    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800"
    : isTerminalFailed
      ? "bg-destructive/10 text-destructive border-destructive/20"
      : isMidflow
        ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800"
        : "bg-muted text-muted-foreground border-border";

  return (
    <span className={`text-xs px-2 py-0.5 rounded-full border ${classes}`}>
      {INSTALLATION_LABELS[status] || status}
    </span>
  );
}

function PublicationBadge({ publication }: { publication?: string }) {
  if (publication !== "preview") return null;
  return (
    <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
      <EyeOff className="w-3 h-3" />
      Preview
    </span>
  );
}

function ConnectorCard({
  connector,
  onSelect,
}: {
  connector: CatalogConnector;
  onSelect: (c: CatalogConnector) => void;
}) {
  const installed = isConnectorInstalled(connector);
  const midflow =
    connector.status &&
    installationStepIndex(connector.status) >= 0 &&
    !installed;

  return (
    <button
      onClick={() => onSelect(connector)}
      className="text-left p-4 rounded-xl border border-border bg-card hover:border-foreground/20 hover:shadow-md transition-all group"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <img
            src={getConnectorLogo(connector.id)}
            alt={connector.name}
            className="w-10 h-10 rounded-lg border border-border shrink-0"
            onError={(e) => {
              (e.target as HTMLImageElement).src = LOGO_FALLBACK;
            }}
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-foreground truncate">
                {connector.name}
              </span>
              <PublicationBadge publication={connector.publication} />
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-muted-foreground">
                {connector.mechanism === "ai_provider"
                  ? "AI Provider"
                  : connector.authType === "oauth"
                    ? "OAuth"
                    : "API Key"}
              </span>
              {connector.webhookSupport && (
                <span className="text-[10px] px-1 py-0.5 rounded bg-muted text-muted-foreground border border-border">
                  Webhook
                </span>
              )}
              {connector.capabilities?.mcp?.length ? (
                <span className="text-[10px] px-1 py-0.5 rounded bg-muted text-muted-foreground border border-border">
                  MCP
                </span>
              ) : null}
            </div>
            {connector.description && (
              <p className="text-xs text-muted-foreground/70 mt-1 line-clamp-2">
                {connector.description}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5 shrink-0">
          {installed && (
            <Check className="w-4 h-4 text-green-600 shrink-0 mt-1" />
          )}
          {midflow && (
            <Loader2 className="w-4 h-4 text-amber-500 shrink-0 mt-1 animate-spin" />
          )}
          <StatusBadge status={connector.status} />
        </div>
      </div>
    </button>
  );
}

function ConnectorDetail({
  connector,
  onBack,
  onInstall,
  installing,
  isAdmin,
}: {
  connector: CatalogConnector;
  onBack: () => void;
  onInstall: (c: CatalogConnector) => void;
  installing: boolean;
  isAdmin: boolean;
}) {
  const installed = isConnectorInstalled(connector);
  const midflow =
    connector.status &&
    installationStepIndex(connector.status) >= 0 &&
    !installed;
  const currentStepIdx = installationStepIndex(connector.status);
  const authLabel =
    connector.mechanism === "ai_provider"
      ? "AI Provider Contract"
      : connector.authType === "oauth"
        ? "OAuth 2.0"
        : "API Key";

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        ← Back to catalog
      </button>

      {/* Header */}
      <div className="flex items-start gap-4">
        <img
          src={getConnectorLogo(connector.id)}
          alt={connector.name}
          className="w-14 h-14 rounded-xl border border-border shrink-0"
          onError={(e) => {
            (e.target as HTMLImageElement).src = LOGO_FALLBACK;
          }}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-foreground">
              {connector.name}
            </h1>
            <PublicationBadge publication={connector.publication} />
          </div>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border">
              {CATEGORY_META[connector.category]?.label || connector.category}
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border">
              {authLabel}
            </span>
            <StatusBadge status={connector.status} />
          </div>
        </div>
      </div>

      {/* Description */}
      {connector.description && (
        <p className="text-sm text-muted-foreground leading-relaxed">
          {connector.description}
        </p>
      )}

      {/* Capabilities + Status Pipeline */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-muted/30 border border-border">
          <div className="text-sm font-medium text-foreground">Capabilities</div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {(connector.capabilities?.auth ? ["Auth"] : [])
              .concat(connector.capabilities?.webhook ? ["Webhooks"] : [])
              .concat(
                connector.capabilities?.mcp?.length
                  ? [`MCP (${connector.capabilities.mcp.length} tools)`]
                  : []
              )
              .map((cap) => (
                <span
                  key={cap}
                  className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20"
                >
                  {cap}
                </span>
              ))}
            {!connector.capabilities?.auth &&
              !connector.capabilities?.webhook &&
              (!connector.capabilities?.mcp ||
                connector.capabilities.mcp.length === 0) && (
                <span className="text-xs text-muted-foreground/60">
                  No capabilities reported
                </span>
              )}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-muted/30 border border-border">
          <div className="text-sm font-medium text-foreground">
            Installation Pipeline
          </div>
          <div className="flex flex-col gap-1 mt-2">
            {INSTALLATION_STEPS.map((step, idx) => {
              const active = currentStepIdx >= idx;
              const isCurrent = currentStepIdx === idx;
              return (
                <div key={step} className="flex items-center gap-2">
                  <div
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      active
                        ? "bg-primary"
                        : "bg-muted-foreground/20"
                    } ${isCurrent ? "ring-2 ring-primary/30" : ""}`}
                  />
                  <span
                    className={`text-[11px] ${
                      active
                        ? "text-foreground font-medium"
                        : "text-muted-foreground/60"
                    }`}
                  >
                    {INSTALLATION_LABELS[step]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* MCP Tools */}
      {connector.mcpTools && connector.mcpTools.length > 0 && (
        <div className="p-4 rounded-xl bg-muted/30 border border-border">
          <div className="text-sm font-medium text-foreground mb-2">
            MCP Tools
          </div>
          <div className="flex flex-wrap gap-1.5">
            {connector.mcpTools.map((tool) => (
              <span
                key={tool}
                className="text-xs px-2 py-0.5 rounded-lg bg-muted border border-border font-mono"
              >
                {tool}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Departments */}
      {connector.departments && connector.departments.length > 0 && (
        <div className="p-4 rounded-xl bg-muted/30 border border-border">
          <div className="text-sm font-medium text-foreground mb-2">
            Best for
          </div>
          <div className="flex flex-wrap gap-1.5">
            {connector.departments.map((dept) => (
              <span
                key={dept}
                className="text-xs px-2 py-0.5 rounded-lg bg-primary/10 text-primary border border-primary/20"
              >
                {dept}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Install / Manage action */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => onInstall(connector)}
          disabled={installing}
          className="h-10 px-6 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-all inline-flex items-center gap-2 disabled:opacity-50"
        >
          {installing ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : installed || midflow ? (
            <>
              <Zap className="w-4 h-4" />
              Manage Connection
            </>
          ) : (
            <>
              <Plug className="w-4 h-4" />
              Install Connector
            </>
          )}
          <ArrowRight className="w-4 h-4" />
        </button>

        {installed && connector.status === "active" && (
          <span className="text-xs text-green-600 flex items-center gap-1">
            <Check className="w-3 h-3" />
            Connected and operational
          </span>
        )}
      </div>

      {/* Admin-only preview warning */}
      {isAdmin && connector.publication === "preview" && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800">
          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-700 dark:text-amber-400">
            <span className="font-medium">Preview connector.</span> This connector
            is not visible to non-admin users. Toggle publication state from the
            admin controls to make it available.
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Loading / Error / Empty States ─────────────────────────────────────────

function LoadingSkeleton() {
  return (
    <div className="p-6 space-y-4 animate-pulse">
      <div className="h-8 w-1/3 rounded bg-muted" />
      <div className="h-10 w-full max-w-md rounded-xl bg-muted" />
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-28 rounded-xl bg-muted/50 border border-border" />
        ))}
      </div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="text-center space-y-3">
        <div className="w-14 h-14 rounded-full bg-card border border-border flex items-center justify-center mx-auto">
          <Plug className="w-6 h-6 text-muted-foreground/60" />
        </div>
        <p className="text-sm font-medium text-muted-foreground">{message}</p>
      </div>
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────────────────────

export interface MarketplaceModuleProps {
  /** Whether the current user has admin privileges (for preview connectors). */
  isAdmin?: boolean;
}

export function MarketplaceModule({
  isAdmin = false,
}: MarketplaceModuleProps) {
  const [catalog, setCatalog] = useState<CatalogConnector[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<string | null>(null);

  // Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  // Detail view state
  const [selectedConnector, setSelectedConnector] =
    useState<CatalogConnector | null>(null);
  const [installing, setInstalling] = useState(false);

  // ─── Load Catalog ──────────────────────────────────────────────────────

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      setSource(null);
      try {
        const data = await apiFetch<{ connectors: CatalogConnector[]; source?: string }>(
          "/api/v1/connectors/catalog",
          { skipAuth: true },
          "Marketplace-Catalog"
        );
        if (!cancelled) setCatalog(data.connectors || []);
        if (!cancelled) setSource(data.source || null);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load catalog");
          setCatalog([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // ─── Filtered Catalog ──────────────────────────────────────────────────

  const filtered = useMemo(() => {
    return catalog.filter((c) => {
      // Search filter
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchesName = c.name.toLowerCase().includes(q);
        const matchesId = c.id.toLowerCase().includes(q);
        const matchesDesc = c.description?.toLowerCase().includes(q);
        const matchesDepts = c.departments?.some((d) =>
          d.toLowerCase().includes(q)
        );
        if (!matchesName && !matchesId && !matchesDesc && !matchesDepts)
          return false;
      }
      if (selectedCategory && c.category !== selectedCategory) return false;
      if (!isAdmin && c.publication === "preview") return false;
      if (c.publication === "preview" && !showPreview && isAdmin) return false;
      return true;
    });
  }, [catalog, searchQuery, selectedCategory, showPreview, isAdmin]);

  // ─── Grouped by Category ──────────────────────────────────────────────

  const categories: ConnectorCategory[] = useMemo(() => {
    const grouped = filtered.reduce(
      (acc, c) => {
        const cat = c.category || "other";
        if (!acc[cat]) acc[cat] = [];
        acc[cat].push(c);
        return acc;
      },
      {} as Record<string, CatalogConnector[]>
    );
    return Object.entries(grouped)
      .map(([id, connectors]) => ({
        id,
        label: CATEGORY_META[id]?.label || id,
        icon: CATEGORY_META[id]?.icon || <Puzzle className="w-4 h-4" />,
        color: CATEGORY_META[id]?.color || "#71717a",
        connectors,
      }))
      .sort((a, b) => b.connectors.length - a.connectors.length);
  }, [filtered]);

  const allCategories = useMemo(() => {
    return [
      ...new Set(
        catalog.map((c) => c.category || "other")
      ),
    ].sort();
  }, [catalog]);

  // ─── Stats ────────────────────────────────────────────────────────────

  const stats = useMemo(() => {
    const total = catalog.length;
    const installed = catalog.filter((c) => isConnectorInstalled(c)).length;
    const available = catalog.filter(
      (c) => c.publication !== "preview" || isAdmin
    ).length;
    return { total, installed, available };
  }, [catalog, isAdmin]);

  // ─── Install Handler ──────────────────────────────────────────────────

  const handleInstall = useCallback(
    async (connector: CatalogConnector) => {
      setInstalling(true);
      try {
        if (connector.authType === "oauth") {
          const authorization = await integrationClient.authorize(connector.id);
          if (authorization.authUrl) {
            window.location.assign(authorization.authUrl);
            return;
          }
        }
        // Non-OAuth connectors: trigger the activation state machine
        // The backend will handle identity → workspace → consent → binding → hydrating → active
        const result = await apiFetch<{ nextStep: string; installationAttemptId: string }>(
          "/api/v1/marketplace/install",
          {
            method: "POST",
            body: { connectorId: connector.id },
          },
          "Marketplace-Install"
        );
        void result;
        // Refresh catalog to pick up new installation state
        const refreshed = await apiFetch<{ connectors: CatalogConnector[]; source?: string }>(
          "/api/v1/connectors/catalog",
          { skipAuth: true },
          "Marketplace-Catalog"
        );
        setCatalog(refreshed.connectors || []);
        setSource(refreshed.source || null);
        // Update the selected connector with fresh data
        const updated = refreshed.connectors?.find(
          (c: CatalogConnector) => c.id === connector.id
        );
        if (updated) setSelectedConnector(updated);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to start connector installation."
        );
      } finally {
        setInstalling(false);
      }
    },
    []
  );

  // ─── Handle connector selection from card ──────────────────────────────

  const handleSelectConnector = useCallback(
    (connector: CatalogConnector) => {
      setSelectedConnector(connector);
    },
    []
  );

  // ─── Detail View ──────────────────────────────────────────────────────

  if (selectedConnector) {
    // Find the latest version from catalog (may have been refreshed)
    const current =
      catalog.find((c) => c.id === selectedConnector.id) || selectedConnector;
    return (
      <div className="h-full overflow-y-auto p-6 font-iw-sans">
        <div className="max-w-3xl mx-auto">
          <ConnectorDetail
            connector={current}
            onBack={() => setSelectedConnector(null)}
            onInstall={handleInstall}
            installing={installing}
            isAdmin={isAdmin}
          />
        </div>
      </div>
    );
  }

  // ─── Browse View ──────────────────────────────────────────────────────

  return (
    <div className="h-full overflow-y-auto font-iw-sans">
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-6 flex items-start justify-between gap-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Marketplace
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Browse, install, and manage connectors for your workspace.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {/* Stats strip */}
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>
                <span className="font-medium text-foreground">{stats.installed}</span> installed
              </span>
              <span>
                <span className="font-medium text-foreground">{stats.available}</span> available
              </span>
            </div>
            {source && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border">
                {source === "mock"
                  ? "UI shell · mock data"
                  : `Catalog: ${source}`}
              </span>
            )}
          </div>
        </div>

        {/* Search + Filter Bar */}
        <div className="mb-6 space-y-3">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search connectors by name, category, or department..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Admin preview toggle */}
            {isAdmin && (
              <button
                onClick={() => setShowPreview(!showPreview)}
                className={`flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg border transition-colors ${
                  showPreview
                    ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800"
                    : "bg-background text-muted-foreground border-border hover:border-foreground/20"
                }`}
              >
                {showPreview ? (
                  <Eye className="w-3.5 h-3.5" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5" />
                )}
                Preview
              </button>
            )}
          </div>

          {/* Category pills */}
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                !selectedCategory
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-muted-foreground border-border hover:border-foreground/20"
              }`}
            >
              All ({catalog.length})
            </button>
            {allCategories.map((cat) => {
              const count = catalog.filter(
                (c) =>
                  (c.category || "other") === cat &&
                  (isAdmin || c.publication !== "preview")
              ).length;
              return (
                <button
                  key={cat}
                  onClick={() =>
                    setSelectedCategory(
                      selectedCategory === cat ? null : cat
                    )
                  }
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                    selectedCategory === cat
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background text-muted-foreground border-border hover:border-foreground/20"
                  }`}
                >
                  {CATEGORY_META[cat]?.label || cat} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Loading */}
        {loading && <LoadingSkeleton />}

        {/* Error */}
        {error && !loading && (
          <div className="text-center py-16 space-y-3">
            <AlertCircle className="w-10 h-10 text-destructive mx-auto" />
            <p className="text-sm text-muted-foreground">{error}</p>
            <p className="text-xs text-muted-foreground/60">
              Showing available catalog data where possible.
            </p>
          </div>
        )}

        {/* Connector grid grouped by category */}
        {!loading && categories.length > 0 && (
          <div className="space-y-8">
            {categories.map((category) => (
              <section key={category.id}>
                <div className="flex items-center gap-2 mb-3">
                  <span style={{ color: category.color }}>
                    {category.icon}
                  </span>
                  <h2 className="text-base font-semibold text-foreground">
                    {category.label}
                  </h2>
                  <span className="text-xs text-muted-foreground">
                    ({category.connectors.length})
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {category.connectors.map((connector) => (
                    <ConnectorCard
                      key={connector.id}
                      connector={connector}
                      onSelect={handleSelectConnector}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && categories.length === 0 && (
          <EmptyState
            message={
              searchQuery
                ? `No connectors match "${searchQuery}"`
                : "No connectors available in this catalog"
            }
          />
        )}
      </div>
    </div>
  );
}

export default MarketplaceModule;
