"use client";

import React, { useState, useEffect, useCallback } from "react";
import { 
  CheckCircle2, AlertCircle, RefreshCw, Unlink, ExternalLink, 
  ShieldCheck, Lock, Sparkles, Plus, Search, Filter, Key, 
  Layers, Check, Copy, Info, Terminal, ChevronDown, CheckCheck,
  Globe, Database, Zap, Cpu, Settings
} from "lucide-react";
import { IntegrationConnection, ProviderCategory } from "@/lib/connectors";

interface ProviderCatalogItem {
  id: string;
  name: string;
  category: ProviderCategory;
  description: string;
  icon: string;
  defaultScopes: string[];
  availableScopes: Array<{ id: string; label: string; description: string; recommended?: boolean }>;
  usePkce: boolean;
  isConfigured: boolean;
  isConnected: boolean;
  connection: IntegrationConnection | null;
}

interface IntegrationsViewProps {
  onSignalTwin?: (message: string) => void;
}

export function IntegrationsView({ onSignalTwin }: IntegrationsViewProps) {
  const [connections, setConnections] = useState<IntegrationConnection[]>([]);
  const [catalog, setCatalog] = useState<ProviderCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [connectingProviderId, setConnectingProviderId] = useState<string | null>(null);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [copiedCallback, setCopiedCallback] = useState(false);
  const [selectedScopesProvider, setSelectedScopesProvider] = useState<ProviderCatalogItem | null>(null);
  const [customScopes, setCustomScopes] = useState<string[]>([]);
  const [forceSandbox, setForceSandbox] = useState(true);
  const [toastMessage, setToastMessage] = useState<{ title: string; desc: string; type: "success" | "error" } | null>(null);

  // Fetch connection status from platform API
  const fetchStatus = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/platform/v1/integrations/status");
      if (!res.ok) throw new Error("Failed to fetch integration status");
      const data = await res.json();
      setConnections(data.connections || []);
      setCatalog(data.catalog || []);
    } catch (err: any) {
      console.error("Error loading integrations:", err);
      showToast("Connection Error", "Could not load integration catalog", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const showToast = (title: string, desc: string, type: "success" | "error" = "success") => {
    setToastMessage({ title, desc, type });
    setTimeout(() => setToastMessage(null), 5000);
  };

  // Listen for cross-origin postMessage from OAuth popup (as per oauth-integration skill)
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Validate origin
      const origin = event.origin;
      if (!origin.endsWith(".run.app") && !origin.includes("localhost") && !origin.includes("127.0.0.1")) {
        return;
      }

      if (event.data?.type === "OAUTH_AUTH_SUCCESS") {
        const { provider, providerName, accountName } = event.data;
        showToast(
          "Account Linked Successfully",
          `Linked ${providerName || provider}${accountName ? ` as ${accountName}` : ""}. Credentials mapped securely to Adaptive Spine.`,
          "success"
        );
        setConnectingProviderId(null);
        setSelectedScopesProvider(null);
        fetchStatus();

        if (onSignalTwin) {
          onSignalTwin(
            `Successfully linked ${providerName || provider} account (${accountName || "Authorized"}). Reconciled entities and registered authorizationRef in Spine.`
          );
        }
      } else if (event.data?.type === "OAUTH_AUTH_ERROR") {
        showToast("Authorization Failed", event.data?.error || "User declined or authorization failed", "error");
        setConnectingProviderId(null);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [fetchStatus, onSignalTwin]);

  // Initiate OAuth authorization popup
  const handleInitiateOAuth = async (provider: ProviderCatalogItem, customScopeList?: string[]) => {
    try {
      setConnectingProviderId(provider.id);
      const scopesToRequest = customScopeList && customScopeList.length > 0 
        ? customScopeList.join(",") 
        : provider.defaultScopes.join(",");

      const params = new URLSearchParams({
        providerId: provider.id,
        scopes: scopesToRequest,
        sandbox: forceSandbox ? "true" : "false",
      });

      // 1. Fetch OAuth authorization URL from platform API
      const res = await fetch(`/api/platform/v1/integrations/oauth/authorize?${params.toString()}`);
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to initialize OAuth flow");
      }

      const { url } = await res.json();

      // 2. Open provider authorize URL directly in popup
      const width = 580;
      const height = 700;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;

      const popup = window.open(
        url,
        `oauth_${provider.id}`,
        `width=${width},height=${height},left=${left},top=${top},status=yes,scrollbars=yes`
      );

      if (!popup) {
        showToast(
          "Popup Blocked",
          "Please allow browser popups for this site to complete account authorization.",
          "error"
        );
        setConnectingProviderId(null);
      }
    } catch (err: any) {
      console.error("OAuth error:", err);
      showToast("OAuth Initialization Error", err.message || "Failed to start authorization flow", "error");
      setConnectingProviderId(null);
    }
  };

  // Disconnect an account
  const handleDisconnect = async (connection: IntegrationConnection) => {
    if (!confirm(`Are you sure you want to unlink ${connection.providerName} (${connection.providerAccountName})? All active token references will be revoked.`)) {
      return;
    }

    try {
      const res = await fetch("/api/platform/v1/integrations/disconnect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connectionId: connection.id }),
      });

      if (!res.ok) {
        throw new Error("Failed to unlink integration");
      }

      showToast("Account Unlinked", `Successfully revoked connection to ${connection.providerName}.`, "success");
      fetchStatus();

      if (onSignalTwin) {
        onSignalTwin(`Unlinked ${connection.providerName} account. Revoked authorizationRef (${connection.authorizationRef}).`);
      }
    } catch (err: any) {
      console.error("Disconnect error:", err);
      showToast("Error", err.message || "Could not unlink account", "error");
    }
  };

  // Trigger on-demand Spine synchronization
  const handleSync = async (connection: IntegrationConnection) => {
    try {
      setSyncingId(connection.id);
      const res = await fetch("/api/platform/v1/integrations/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connectionId: connection.id }),
      });

      if (!res.ok) throw new Error("Sync failed");
      const data = await res.json();

      showToast("Spine Reconciled", `Successfully synced latest data from ${connection.providerName}.`, "success");
      fetchStatus();

      if (onSignalTwin) {
        onSignalTwin(`Synced ${connection.providerName} into Adaptive Spine. Verified entity states across active context.`);
      }
    } catch (err: any) {
      console.error("Sync error:", err);
      showToast("Sync Error", err.message || "Could not sync data from provider", "error");
    } finally {
      setSyncingId(null);
    }
  };

  const copyCallbackUrl = () => {
    const callbackUrl = typeof window !== "undefined" 
      ? `${window.location.origin}/api/platform/v1/integrations/oauth/callback`
      : "/api/platform/v1/integrations/oauth/callback";
    navigator.clipboard.writeText(callbackUrl);
    setCopiedCallback(true);
    setTimeout(() => setCopiedCallback(false), 2500);
  };

  const filteredCatalog = catalog.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === "all" || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className={`p-4 rounded-xl border flex items-start gap-3 shadow-lg transition-all ${
          toastMessage.type === "success" 
            ? "bg-emerald-950/70 border-emerald-500/40 text-emerald-100" 
            : "bg-rose-950/70 border-rose-500/40 text-rose-100"
        }`}>
          {toastMessage.type === "success" ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
          )}
          <div className="flex-1">
            <h4 className="font-semibold text-sm">{toastMessage.title}</h4>
            <p className="text-xs opacity-90 mt-0.5">{toastMessage.desc}</p>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-xs opacity-60 hover:opacity-100">✕</button>
        </div>
      )}

      {/* Top Header & Overview Banner */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-primary/10 text-primary text-xs font-semibold px-2.5 py-0.5 rounded-full border border-primary/20 flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" />
                Zero Token Materialization
              </span>
              <span className="bg-emerald-500/10 text-emerald-500 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-emerald-500/20 flex items-center gap-1.5">
                <Check className="h-3 w-3" />
                OAuth 2.0 / OIDC Compliant
              </span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-foreground mt-2">Provider-Agnostic Account Links</h2>
            <p className="text-xs text-muted-foreground mt-1 max-w-2xl leading-relaxed">
              Connect external services (GitHub, Google, Salesforce, Slack, Jira) to feed live evidence into the Adaptive Spine. Credentials reside in the isolated connection vault; IntegrateWise holds only revocable <code className="text-primary font-mono text-[11px]">authorizationRef</code> identifiers.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button 
              onClick={() => setShowConfigModal(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-medium border border-border bg-background hover:bg-muted text-foreground flex items-center gap-2 transition-colors">
              <Terminal className="h-3.5 w-3.5 text-muted-foreground" />
              <span>OAuth Settings & Specs</span>
            </button>
            <button 
              onClick={fetchStatus}
              disabled={loading}
              className="p-2 rounded-xl border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              title="Refresh status">
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-border/60">
          <div className="p-3 bg-muted/30 rounded-xl border border-border/50">
            <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-semibold">Active Links</p>
            <p className="text-xl font-bold text-foreground mt-1">{connections.filter(c => c.status === 'active').length}</p>
          </div>
          <div className="p-3 bg-muted/30 rounded-xl border border-border/50">
            <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-semibold">Supported Catalog</p>
            <p className="text-xl font-bold text-foreground mt-1">{catalog.length || 9} Providers</p>
          </div>
          <div className="p-3 bg-muted/30 rounded-xl border border-border/50">
            <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-semibold">Tenant Boundary</p>
            <p className="text-xs font-mono font-medium text-primary mt-2 truncate">tenant_customer_zero</p>
          </div>
          <div className="p-3 bg-muted/30 rounded-xl border border-border/50 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-semibold">Simulation Mode</p>
              <p className="text-xs font-medium text-foreground mt-1">{forceSandbox ? "Enabled (Demo)" : "Live Credentials"}</p>
            </div>
            <button 
              onClick={() => setForceSandbox(!forceSandbox)}
              className={`text-[10px] font-bold px-2 py-1 rounded-md border transition-colors ${
                forceSandbox 
                  ? "bg-amber-500/10 text-amber-500 border-amber-500/20 hover:bg-amber-500/20" 
                  : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20"
              }`}>
              {forceSandbox ? "Sandbox" : "Live"}
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 1: Active Linked Accounts */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" />
              Connected External Accounts ({connections.length})
            </h3>
            <p className="text-xs text-muted-foreground">Authorized external systems actively synchronizing entities into your workspace context.</p>
          </div>
        </div>

        {connections.length === 0 ? (
          <div className="p-10 border border-dashed rounded-2xl text-center bg-card/40 space-y-3">
            <Unlink className="h-8 w-8 text-muted-foreground mx-auto opacity-50" />
            <p className="text-sm font-medium text-foreground">No External Accounts Linked</p>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Select any provider from the catalog below to establish a secure OAuth connection.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {connections.map((conn) => (
              <div 
                key={conn.id} 
                className="p-5 bg-card border border-border hover:border-primary/40 rounded-2xl shadow-sm transition-all relative overflow-hidden group">
                
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                      {conn.providerName.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-sm text-foreground">{conn.providerName}</h4>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                          conn.status === 'active' 
                            ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' 
                            : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                        }`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                          {conn.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-foreground mt-0.5">{conn.providerAccountName}</p>
                      {conn.providerAccountEmail && (
                        <p className="text-[11px] text-muted-foreground">{conn.providerAccountEmail}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleSync(conn)}
                      disabled={syncingId === conn.id}
                      className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
                      title="Sync entities now">
                      <RefreshCw className={`h-4 w-4 ${syncingId === conn.id ? "animate-spin text-primary" : ""}`} />
                    </button>
                    <button
                      onClick={() => handleDisconnect(conn)}
                      className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                      title="Unlink account">
                      <Unlink className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Scopes and Metadata */}
                <div className="mt-4 pt-3 border-t border-border/60 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1 font-mono text-[10px] bg-muted/60 px-2 py-0.5 rounded border border-border">
                      <Lock className="h-2.5 w-2.5 text-primary" />
                      {conn.authorizationRef}
                    </span>
                    <span>Last Synced: {new Date(conn.lastSyncAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {conn.scopes.slice(0, 4).map((s, idx) => (
                      <span key={idx} className="text-[10px] font-mono bg-muted text-muted-foreground px-2 py-0.5 rounded-md border border-border">
                        {s}
                      </span>
                    ))}
                    {conn.scopes.length > 4 && (
                      <span className="text-[10px] text-muted-foreground px-1.5 py-0.5">
                        +{conn.scopes.length - 4} more
                      </span>
                    )}
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: Provider Catalog */}
      <div className="space-y-4 pt-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <Globe className="h-4 w-4 text-primary" />
              Available Integration Connectors
            </h3>
            <p className="text-xs text-muted-foreground">Launch popup OAuth consent flow with provider-agnostic token exchange.</p>
          </div>

          {/* Search & Filter */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search catalog..."
                className="h-8 w-44 rounded-xl border border-border bg-background pl-8 pr-3 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            
            <select
              value={activeCategory}
              onChange={(e) => setActiveCategory(e.target.value)}
              className="h-8 rounded-xl border border-border bg-background px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary">
              <option value="all">All Categories</option>
              <option value="development">Development</option>
              <option value="crm">CRM & Sales</option>
              <option value="communication">Communication</option>
              <option value="productivity">Productivity</option>
              <option value="custom">Fitness & Custom</option>
            </select>
          </div>
        </div>

        {/* Catalog Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filteredCatalog.map((provider) => {
            const isConnected = provider.isConnected;
            const isConnecting = connectingProviderId === provider.id;

            return (
              <div 
                key={provider.id} 
                className={`p-5 rounded-2xl border bg-card transition-all flex flex-col justify-between ${
                  isConnected ? "border-emerald-500/30 bg-emerald-500/[0.02]" : "border-border hover:border-primary/40"
                }`}>
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold text-base">
                      {provider.name.charAt(0)}
                    </div>
                    <span className="text-[10px] uppercase font-semibold tracking-wider text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-full border border-border">
                      {provider.category}
                    </span>
                  </div>

                  <h4 className="font-bold text-sm text-foreground">{provider.name}</h4>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                    {provider.description}
                  </p>

                  <div className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <Lock className="h-3 w-3 text-primary" />
                    <span>{provider.usePkce ? "PKCE S256 Challenge" : "HMAC State Auth"}</span>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-border/50 flex items-center justify-between gap-2">
                  <button 
                    onClick={() => {
                      setSelectedScopesProvider(provider);
                      setCustomScopes([...provider.defaultScopes]);
                    }}
                    className="text-[11px] text-muted-foreground hover:text-foreground font-medium underline-offset-4 hover:underline">
                    Configure Scopes
                  </button>

                  {isConnected ? (
                    <span className="text-xs font-semibold text-emerald-500 flex items-center gap-1">
                      <Check className="h-3.5 w-3.5" />
                      Connected
                    </span>
                  ) : (
                    <button
                      onClick={() => handleInitiateOAuth(provider)}
                      disabled={isConnecting}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-primary text-primary-foreground hover:opacity-90 transition-opacity flex items-center gap-1.5 disabled:opacity-50">
                      {isConnecting ? (
                        <>
                          <RefreshCw className="h-3 w-3 animate-spin" />
                          <span>Connecting...</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          <span>Connect</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* MODAL: Configure Scopes Before Linking */}
      {selectedScopesProvider && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 className="text-base font-bold text-foreground">Configure {selectedScopesProvider.name} Scopes</h3>
                <p className="text-xs text-muted-foreground">Select granted permissions for Spine synchronization</p>
              </div>
              <button 
                onClick={() => setSelectedScopesProvider(null)}
                className="text-muted-foreground hover:text-foreground">✕</button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {selectedScopesProvider.availableScopes.map((scope) => {
                const isSelected = customScopes.includes(scope.id);
                return (
                  <div 
                    key={scope.id}
                    onClick={() => {
                      if (isSelected) {
                        setCustomScopes(customScopes.filter(s => s !== scope.id));
                      } else {
                        setCustomScopes([...customScopes, scope.id]);
                      }
                    }}
                    className={`p-3 rounded-xl border text-xs cursor-pointer transition-all flex items-start gap-3 ${
                      isSelected 
                        ? "bg-primary/10 border-primary text-foreground" 
                        : "bg-muted/30 border-border text-muted-foreground hover:bg-muted/60"
                    }`}>
                    <input 
                      type="checkbox" 
                      checked={isSelected} 
                      onChange={() => {}} 
                      className="mt-0.5 rounded text-primary focus:ring-0" 
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-foreground">{scope.label}</span>
                        {scope.recommended && (
                          <span className="text-[10px] text-primary font-bold uppercase">Recommended</span>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{scope.description}</p>
                      <code className="text-[10px] font-mono text-primary/80 mt-1 block">{scope.id}</code>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-3 pt-3 border-t border-border">
              <button 
                onClick={() => setSelectedScopesProvider(null)}
                className="flex-1 py-2 rounded-xl border border-border text-xs font-medium text-muted-foreground hover:text-foreground">
                Cancel
              </button>
              <button 
                onClick={() => {
                  handleInitiateOAuth(selectedScopesProvider, customScopes);
                }}
                disabled={customScopes.length === 0}
                className="flex-1 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2">
                <span>Start OAuth Popup</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: OAuth Settings & Architecture Inspector */}
      {showConfigModal && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-5 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-primary/10 rounded-lg text-primary">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-foreground">OAuth Configuration & Integration Contracts</h3>
                  <p className="text-xs text-muted-foreground">RFC 8414 & Descope Connection Hub Standards</p>
                </div>
              </div>
              <button onClick={() => setShowConfigModal(false)} className="text-muted-foreground hover:text-foreground">✕</button>
            </div>

            {/* Exact Callback URL */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-primary" />
                Exact Redirect Callback URI
              </label>
              <div className="flex items-center gap-2">
                <input 
                  type="text" 
                  readOnly 
                  value={typeof window !== "undefined" ? `${window.location.origin}/api/platform/v1/integrations/oauth/callback` : ""} 
                  className="flex-1 h-9 rounded-xl border border-border bg-muted/50 px-3 font-mono text-xs text-foreground focus:outline-none"
                />
                <button 
                  onClick={copyCallbackUrl}
                  className="h-9 px-3 rounded-xl bg-primary text-primary-foreground text-xs font-semibold flex items-center gap-1.5 shrink-0">
                  {copiedCallback ? <CheckCheck className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedCallback ? "Copied!" : "Copy"}</span>
                </button>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Register this exact callback URI in your external OAuth provider dashboards (GitHub Developer Apps, Google Cloud Credentials, Salesforce Connected Apps, etc.).
              </p>
            </div>

            {/* Discovery Endpoints */}
            <div className="bg-muted/40 p-4 rounded-xl border border-border space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                <Database className="h-3.5 w-3.5 text-primary" />
                Live OAuth Discovery Endpoints
              </h4>
              <div className="space-y-1.5 text-xs font-mono text-muted-foreground">
                <div className="flex items-center justify-between bg-card p-2 rounded-lg border border-border">
                  <span>GET /.well-known/oauth-authorization-server</span>
                  <a href="/.well-known/oauth-authorization-server" target="_blank" className="text-primary hover:underline flex items-center gap-1 text-[11px]">
                    View JSON <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <div className="flex items-center justify-between bg-card p-2 rounded-lg border border-border">
                  <span>GET /.well-known/oauth-protected-resource</span>
                  <a href="/.well-known/oauth-protected-resource" target="_blank" className="text-primary hover:underline flex items-center gap-1 text-[11px]">
                    View JSON <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>

            {/* Architecture Invariant Callout */}
            <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl space-y-1 text-xs text-foreground">
              <p className="font-bold flex items-center gap-1.5 text-primary">
                <Zap className="h-3.5 w-3.5" />
                Decoupled Vault & AuthorizationRef Model
              </p>
              <p className="text-muted-foreground leading-relaxed">
                When external accounts are authorized, raw tokens are stored in the server-side credential vault. The workspace client, projections, and AI Twin receive only an opaque <code className="text-primary font-mono text-[11px]">authorizationRef</code>. Capability invocations resolve credentials at the edge right before execution, guaranteeing zero token leakage.
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <button 
                onClick={() => setShowConfigModal(false)}
                className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
