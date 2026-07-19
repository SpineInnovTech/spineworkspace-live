/**
 * MarketplacePage — Browse, discover, and install connectors.
 *
 * Route: /marketplace
 * Route: /marketplace/:connectorId
 *
 * Responsibilities:
 *   - Browse all available connectors by category
 *   - View connector details (capabilities, auth type, MCP tools)
 *   - Install connectors → triggers ConnectorActivationPipeline
 *   - Manage installed connectors (view status, disconnect)
 *
 * This is a catalog and installation surface only.
 * Business logic lives in the Connector Activation Pipeline.
 */

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Filter,
  ArrowRight,
  ArrowLeft,
  Check,
  ExternalLink,
  Plug,
  Shield,
  Puzzle,
  Loader2,
  X,
  AlertCircle,
} from "lucide-react";
import { MarketingShell } from "@/pages/marketing/MarketingShell";
import { apiFetch } from "@/lib/api-client";
import { useAuth } from "@/components/core/auth/auth-provider";
import { ConnectorsStep, type ConnectorSelection } from "@/components/activation/onboarding";
import { ConnectorActivationPipeline } from "@/components/marketplace/ConnectorActivationPipeline";

// ─── Types ───────────────────────────────────────────────────────────────────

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
}

interface ConnectorCategory {
  id: string;
  label: string;
  icon: React.ReactNode;
  connectors: CatalogConnector[];
}

// ─── Category Metadata ───────────────────────────────────────────────────────

const CATEGORY_META: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  crm: { label: "CRM", icon: <Plug className="w-4 h-4" />, color: "#3B82F6" },
  accounting: { label: "Accounting", icon: <Puzzle className="w-4 h-4" />, color: "#10B981" },
  billing: { label: "Billing", icon: <Puzzle className="w-4 h-4" />, color: "#8B5CF6" },
  payments: { label: "Payments", icon: <Puzzle className="w-4 h-4" />, color: "#F59E0B" },
  ecommerce: { label: "E-Commerce", icon: <Puzzle className="w-4 h-4" />, color: "#EC4899" },
  analytics: { label: "Analytics", icon: <Puzzle className="w-4 h-4" />, color: "#06B6D4" },
  docs: { label: "Documents", icon: <Puzzle className="w-4 h-4" />, color: "#84CC16" },
  storage: { label: "Storage", icon: <Puzzle className="w-4 h-4" />, color: "#F97316" },
  communication: { label: "Communication", icon: <Puzzle className="w-4 h-4" />, color: "#EF4444" },
  support: { label: "Support", icon: <Puzzle className="w-4 h-4" />, color: "#14B8A6" },
  productivity: { label: "Productivity", icon: <Puzzle className="w-4 h-4" />, color: "#A855F7" },
  project_management: { label: "Project Management", icon: <Puzzle className="w-4 h-4" />, color: "#6366F1" },
  source_control: { label: "Source Control", icon: <Puzzle className="w-4 h-4" />, color: "#64748B" },
  marketing: { label: "Marketing", icon: <Puzzle className="w-4 h-4" />, color: "#D946EF" },
  llm: { label: "AI / LLM", icon: <Puzzle className="w-4 h-4" />, color: "#0EA5E9" },
};

// ─── Connector Logo Helper ───────────────────────────────────────────────────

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

function getConnectorLogo(connectorId: string): string {
  const logo = CONNECTOR_LOGOS[connectorId];
  if (logo) {
    return `https://cdn.simpleicons.org/${logo.slug}${logo.color ? `/${logo.color}` : ""}`;
  }
  return `https://cdn.simpleicons.org/plug/666666`;
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function MarketplacePage() {
  const { connectorId } = useParams<{ connectorId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [catalog, setCatalog] = useState<CatalogConnector[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [activatingConnector, setActivatingConnector] = useState<CatalogConnector | null>(null);

  // ─── Load Catalog ──────────────────────────────────────────────────────

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const data = await apiFetch<{ connectors: CatalogConnector[] }>(
          "/api/v1/connectors/catalog",
          { skipAuth: true },
          "Marketplace-Catalog"
        );
        if (!cancelled) setCatalog(data.connectors || []);
      } catch (err: any) {
        if (!cancelled) setError(err?.message || "Failed to load catalog");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  // ─── Filter + Group ────────────────────────────────────────────────────

  const filtered = catalog.filter((c) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (!c.name.toLowerCase().includes(q) && !c.id.toLowerCase().includes(q)) return false;
    }
    if (selectedCategory && c.category !== selectedCategory) return false;
    return true;
  });

  const categories: ConnectorCategory[] = Object.entries(
    filtered.reduce((acc, c) => {
      const cat = c.category || "other";
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(c);
      return acc;
    }, {} as Record<string, CatalogConnector[]>)
  ).map(([id, connectors]) => ({
    id,
    label: CATEGORY_META[id]?.label || id,
    icon: CATEGORY_META[id]?.icon || <Plug className="w-4 h-4" />,
    connectors,
  }));

  const allCategories = Object.keys(
    catalog.reduce((acc, c) => {
      acc[c.category || "other"] = true;
      return acc;
    }, {} as Record<string, boolean>)
  );

  // ─── Install Handler ───────────────────────────────────────────────────

  const handleInstall = useCallback((connector: CatalogConnector) => {
    setActivatingConnector(connector);
  }, []);

  const handleConnectorsComplete = useCallback((data: { connectors: ConnectorSelection[] }) => {
    // After OAuth/selection via ConnectorsStep, hand off to activation pipeline
    if (activatingConnector && data.connectors.length > 0) {
      setActivatingConnector(null);
      // The activation pipeline will handle the rest
    }
  }, [activatingConnector]);

  const handleActivationComplete = useCallback(() => {
    setActivatingConnector(null);
    // Refresh catalog to show connected status
    window.location.reload();
  }, []);

  // ─── Detail View ───────────────────────────────────────────────────────

  if (connectorId) {
    const connector = catalog.find((c) => c.id === connectorId);
    if (!connector && !loading) {
      return (
        <MarketingShell meta={{ title: "Connector Not Found | IntegrateWise" }}>
          <div className="min-h-screen bg-background flex items-center justify-center">
            <div className="text-center space-y-4">
              <p className="text-muted-foreground">Connector not found</p>
              <button
                onClick={() => navigate("/marketplace")}
                className="text-primary font-semibold hover:underline"
              >
                Back to Marketplace
              </button>
            </div>
          </div>
        </MarketingShell>
      );
    }

    return (
      <MarketingShell meta={{ title: `${connector?.name || "Connector"} | IntegrateWise Marketplace` }}>
        <div className="min-h-screen bg-background">
          <div className="max-w-4xl mx-auto px-6 py-12">
            <button
              onClick={() => navigate("/marketplace")}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Marketplace
            </button>

            {connector && (
              <div className="space-y-8">
                <div className="flex items-start gap-6">
                  <img
                    src={getConnectorLogo(connector.id)}
                    alt={connector.name}
                    className="w-16 h-16 rounded-2xl border border-border"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect fill='%23f4f4f5' width='100' height='100' rx='20'/><text x='50' y='60' text-anchor='middle' fill='%2371717a' font-size='32'>🔌</text></svg>";
                    }}
                  />
                  <div className="flex-1">
                    <h1 className="text-3xl font-semibold text-foreground">{connector.name}</h1>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                        {CATEGORY_META[connector.category]?.label || connector.category}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                        {connector.authType === "oauth" ? "OAuth 2.0" : "API Key"}
                      </span>
                      {connector.connectedAt && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                          Connected
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {connector.description && (
                  <p className="text-muted-foreground">{connector.description}</p>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-muted/30 border border-border">
                    <div className="text-sm font-medium text-foreground">Authentication</div>
                    <div className="text-sm text-muted-foreground mt-1">
                      {connector.authType === "oauth" ? "OAuth 2.0 with PKCE" : "API Key"}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-muted/30 border border-border">
                    <div className="text-sm font-medium text-foreground">Webhook Support</div>
                    <div className="text-sm text-muted-foreground mt-1">
                      {connector.webhookSupport ? "Real-time events" : "Polling only"}
                    </div>
                  </div>
                </div>

                {connector.mcpTools && connector.mcpTools.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-foreground mb-3">MCP Tools</h3>
                    <div className="flex flex-wrap gap-2">
                      {connector.mcpTools.map((tool) => (
                        <span
                          key={tool}
                          className="text-xs px-2 py-1 rounded-lg bg-muted border border-border font-mono"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {connector.departments && connector.departments.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-foreground mb-3">Best for</h3>
                    <div className="flex flex-wrap gap-2">
                      {connector.departments.map((dept) => (
                        <span
                          key={dept}
                          className="text-xs px-2 py-1 rounded-lg bg-primary/10 text-primary border border-primary/20"
                        >
                          {dept}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  onClick={() => handleInstall(connector)}
                  className="h-[44px] px-8 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-all inline-flex items-center gap-2"
                >
                  {connector.connectedAt ? "Manage Connection" : "Install Connector"}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </MarketingShell>
    );
  }

  // ─── Activation Overlay ────────────────────────────────────────────────

  if (activatingConnector) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <button
            onClick={() => setActivatingConnector(null)}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Marketplace
          </button>

          <div className="bg-card border border-border rounded-[24px] shadow-lg p-8">
            <ConnectorsStep
              onComplete={handleConnectorsComplete}
              onBack={() => setActivatingConnector(null)}
              role={user?.user_metadata?.department || user?.role || "BIZOPS"}
              industry={(user?.user_metadata as any)?.industry || "SaaS / Technology"}
            />
          </div>
        </div>
      </div>
    );
  }

  // ─── Browse View ───────────────────────────────────────────────────────

  return (
    <MarketingShell meta={{ title: "Marketplace | IntegrateWise", canonical: "https://integratewise.ai/marketplace" }}>
      <div className="min-h-screen bg-background">
        <section className="max-w-6xl mx-auto px-6 py-12">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-semibold tracking-tight">Marketplace</h1>
            <p className="mt-2 text-muted-foreground">
              Discover and install connectors to bring your data into IntegrateWise.
            </p>
          </div>

          {/* Search + Filter */}
          <div className="flex items-center gap-4 mb-8">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search connectors..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                  !selectedCategory
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-muted-foreground border-border hover:border-foreground/20"
                }`}
              >
                All
              </button>
              {allCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                    selectedCategory === cat
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background text-muted-foreground border-border hover:border-foreground/20"
                  }`}
                >
                  {CATEGORY_META[cat]?.label || cat}
                </button>
              ))}
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="text-center py-20">
              <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
              <p className="text-muted-foreground">{error}</p>
            </div>
          )}

          {/* Categories */}
          {!loading && !error && (
            <div className="space-y-10">
              {categories.map((category) => (
                <div key={category.id}>
                  <div className="flex items-center gap-2 mb-4">
                    <span style={{ color: CATEGORY_META[category.id]?.color }}>
                      {category.icon}
                    </span>
                    <h2 className="text-lg font-semibold text-foreground">{category.label}</h2>
                    <span className="text-xs text-muted-foreground">({category.connectors.length})</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {category.connectors.map((connector) => (
                      <motion.button
                        key={connector.id}
                        onClick={() => navigate(`/marketplace/${connector.id}`)}
                        className="text-left p-5 rounded-xl border border-border bg-card hover:border-foreground/20 hover:shadow-md transition-all"
                        whileHover={{ y: -2 }}
                      >
                        <div className="flex items-start gap-3">
                          <img
                            src={getConnectorLogo(connector.id)}
                            alt={connector.name}
                            className="w-10 h-10 rounded-lg border border-border shrink-0"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect fill='%23f4f4f5' width='100' height='100' rx='20'/><text x='50' y='60' text-anchor='middle' fill='%2371717a' font-size='32'>🔌</text></svg>";
                            }}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-foreground">{connector.name}</div>
                            <div className="text-xs text-muted-foreground mt-0.5">
                              {connector.authType === "oauth" ? "OAuth" : "API Key"}
                            </div>
                          </div>
                          {connector.connectedAt && (
                            <Check className="w-4 h-4 text-green-600 shrink-0 mt-1" />
                          )}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              ))}

              {categories.length === 0 && (
                <div className="text-center py-20">
                  <p className="text-muted-foreground">No connectors found</p>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </MarketingShell>
  );
}

export default MarketplacePage;
