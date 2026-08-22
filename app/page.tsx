"use client";

import React, { useState, useEffect } from "react";
import { 
  Layers, 
  Link2, 
  Shield, 
  Activity, 
  Sparkles, 
  Send, 
  Search, 
  Terminal, 
  Database, 
  ArrowUpRight, 
  CheckCircle2,
  ChevronRight, 
  RefreshCw, 
  Cpu, 
  Bot, 
  Bell, 
  ShieldCheck,
  Code2, 
  GitBranch, 
  Briefcase, 
  FileCode2, 
  Zap, 
  Settings,
  Users, 
  UserCheck, 
  Lock, 
  ExternalLink,
  Globe,
  SlidersHorizontal,
  ChevronDown
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { DOMAIN_REGISTRY, DomainEntry, DomainLayer } from "@/lib/domain-registry";
import { DomainIcon } from "@/lib/icon-resolver";
import { DomainUrlBar } from "@/components/domain/domain-url-bar";
import { QuickDomainSwitcher } from "@/components/domain/quick-domain-switcher";
import { DomainRegistryMap } from "@/components/domain/domain-registry-map";
import { IntegrationsView } from "@/components/integrations/integrations-view";
import { GenericProjectionView } from "@/components/domain/projections/generic-projection-view";
import { AuthProjectionView } from "@/components/domain/projections/auth-projection-view";
import { McpProjectionView } from "@/components/domain/projections/mcp-projection-view";
import { DocsProjectionView } from "@/components/domain/projections/docs-projection-view";
import { BrandstoreProjectionView } from "@/components/domain/projections/brandstore-projection-view";
import { OrgMemoryProjectionView } from "@/components/domain/projections/orgmemory-projection-view";

export default function WorkspacePage() {
  const { user } = useAuth();
  
  // Active Domain State
  const [selectedDomain, setSelectedDomain] = useState<DomainEntry>(
    () => DOMAIN_REGISTRY.find(d => d.slug === "connector") || DOMAIN_REGISTRY[0]
  );
  const [viewMode, setViewMode] = useState<"projection" | "registry_matrix">("projection");
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);
  const [sidebarFilter, setSidebarFilter] = useState<DomainLayer | "ALL">("ALL");

  // Cognitive Twin Chat State
  const [twinMessages, setTwinMessages] = useState<Array<{ sender: "twin" | "user"; text: string; time: string }>>([
    {
      sender: "twin",
      text: "Welcome to Spine Workspace. I am monitoring your 29 domain projections compiled over the Adaptive Spine. Select any subdomain or launch Cmd+K to switch context.",
      time: "10:00 AM",
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");

  const handleSelectDomain = (domain: DomainEntry) => {
    setSelectedDomain(domain);
    setViewMode("projection");
    
    // Proactively post twin context signal
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setTwinMessages(prev => [
      ...prev,
      {
        sender: "twin",
        text: `Switched projection context to [${domain.slug}] (${domain.subdomain}). Context Compiler hydrated ${domain.entities.length} active entities and ${domain.capabilities.length} governed capabilities.`,
        time: now
      }
    ]);
  };

  const handleSendTwinMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMsg = inputMessage;
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    setTwinMessages(prev => [...prev, { sender: "user", text: userMsg, time: now }]);
    setInputMessage("");

    setTimeout(() => {
      let reply = `Acknowledged for [${selectedDomain.slug}]. Context compiled over active Spine entities.`;
      const lower = userMsg.toLowerCase();

      if (lower.includes("github") || lower.includes("repo") || lower.includes("pr")) {
        reply = "GitHub connection (ref: descope:github:auth_98124f) shows 8 active repositories and 12 pull requests in review. Reconciled latest commits to Engineering projection.";
      } else if (lower.includes("salesforce") || lower.includes("crm") || lower.includes("deal")) {
        reply = "Salesforce connection (ref: descope:salesforce:auth_3381a9) reports $4.85M weighted pipeline. 7 deals closing this month.";
      } else if (lower.includes("oauth") || lower.includes("token") || lower.includes("vault")) {
        reply = "All 29 subdomains adhere to zero-credential materialization. integratewise-live stores only opaque authorizationRefs, delegating token storage to the secure connection vault.";
      } else if (lower.includes("mcp") || lower.includes("tool") || lower.includes("agent")) {
        reply = "Governed MCP Server Boundary exposed at mcp.spineworkspace.com. 18 servers online running v2024-11-05 JSON-RPC 2.0 protocol.";
      } else if (lower.includes("domain") || lower.includes("subdomain") || lower.includes("layers")) {
        reply = "The Complete Domain Registry contains 29 subdomains across 4 layers: Auth (1), External Workbenches (15), Common Platform (6), and Internal Reference (6).";
      }

      setTwinMessages(prev => [
        ...prev, 
        { sender: "twin", text: reply, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }
      ]);
    }, 500);
  };

  const handleTwinSignal = (text: string) => {
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setTwinMessages(prev => [...prev, { sender: "twin", text, time: now }]);
  };

  const filteredSidebarDomains = DOMAIN_REGISTRY.filter(
    d => sidebarFilter === "ALL" || d.layer === sidebarFilter
  );

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden font-sans">
      
      {/* 1. LEFT SIDEBAR - 29 DOMAIN WORKSPACE NAVIGATION */}
      <aside className="w-64 border-r border-border bg-card/70 flex flex-col justify-between shrink-0">
        <div className="flex flex-col h-[calc(100vh-64px)]">
          {/* Brand Header */}
          <div className="h-16 px-4 border-b border-border flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-extrabold text-xs shadow-md shadow-primary/20">
                IW
              </div>
              <div>
                <h1 className="font-bold text-xs leading-none tracking-tight">IntegrateWise</h1>
                <p className="text-[9px] text-muted-foreground mt-0.5 tracking-wider font-mono uppercase">Spine Workspace</p>
              </div>
            </div>
            
            <button
              onClick={() => setIsSwitcherOpen(true)}
              className="text-[10px] font-mono font-semibold px-2 py-1 rounded-md bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground border border-border transition-colors"
              title="Open Command Palette (Cmd+K)">
              ⌘K
            </button>
          </div>

          {/* Quick Domain Matrix Action */}
          <div className="p-3 border-b border-border/80 shrink-0">
            <button
              onClick={() => setViewMode("registry_matrix")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                viewMode === "registry_matrix"
                  ? "bg-primary text-primary-foreground shadow-sm shadow-primary/30"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground border border-border/60"
              }`}>
              <span className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                <span>29 Domain Registry</span>
              </span>
              <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                viewMode === "registry_matrix" ? "bg-white/20 text-white" : "bg-background text-muted-foreground"
              }`}>
                29 Map
              </span>
            </button>
          </div>

          {/* Sidebar Layer Filter Tabs */}
          <div className="px-3 py-2 border-b border-border/60 flex items-center gap-1 overflow-x-auto text-[10px] shrink-0">
            {(["ALL", "External", "Common", "Internal", "Auth"] as const).map((layer) => (
              <button
                key={layer}
                onClick={() => setSidebarFilter(layer)}
                className={`px-2 py-0.5 rounded-md font-medium whitespace-nowrap transition-colors ${
                  sidebarFilter === layer
                    ? "bg-primary/20 text-primary font-bold"
                    : "text-muted-foreground hover:text-foreground"
                }`}>
                {layer}
              </button>
            ))}
          </div>

          {/* Subdomain List Scroll Area */}
          <div className="p-2 space-y-4 overflow-y-auto flex-1">
            {/* Group by Layer */}
            {(["Auth", "External", "Common", "Internal"] as const)
              .filter(l => sidebarFilter === "ALL" || sidebarFilter === l)
              .map((layer) => {
                const layerDomains = filteredSidebarDomains.filter(d => d.layer === layer);
                if (layerDomains.length === 0) return null;

                return (
                  <div key={layer} className="space-y-1">
                    <p className="px-2 text-[9px] font-bold uppercase tracking-wider text-muted-foreground/70 font-mono">
                      {layer} Layer ({layerDomains.length})
                    </p>
                    <div className="space-y-0.5">
                      {layerDomains.map((domain) => {
                        const isSelected = viewMode === "projection" && selectedDomain.slug === domain.slug;
                        return (
                          <button
                            key={domain.slug}
                            onClick={() => handleSelectDomain(domain)}
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all group ${
                              isSelected
                                ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20 font-semibold"
                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            }`}>
                            <span className="flex items-center gap-2 truncate">
                              <DomainIcon name={domain.icon} className={`h-3.5 w-3.5 shrink-0 ${isSelected ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"}`} />
                              <span className="truncate">{domain.name}</span>
                            </span>
                            <span className={`text-[10px] font-mono px-1 rounded shrink-0 ml-1 ${
                              isSelected ? "bg-white/20 text-white" : "text-muted-foreground/60"
                            }`}>
                              {domain.slug}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* User / Tenant Footnote */}
        <div className="p-3 border-t border-border bg-card/50">
          <div className="p-2 bg-muted/40 rounded-xl border border-border/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-primary/20 text-primary font-bold text-[10px] flex items-center justify-center">
                SC
              </div>
              <div className="overflow-hidden">
                <p className="text-[11px] font-semibold text-foreground truncate">{user?.name || "Sarah Chen"}</p>
                <p className="text-[9px] text-muted-foreground font-mono truncate">{user?.tenantId || "tenant_customer_zero"}</p>
              </div>
            </div>
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" title="Edge Connected"></div>
          </div>
        </div>
      </aside>

      {/* 2. CENTER CANVAS AREA */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* Domain Navigation Emulation Bar */}
        <DomainUrlBar 
          currentDomain={selectedDomain}
          onSelectDomain={handleSelectDomain}
          onOpenSwitcher={() => setIsSwitcherOpen(true)}
        />

        {/* Main Canvas Scroll Area */}
        <main className="flex-1 overflow-y-auto p-6 bg-background/60">
          {viewMode === "registry_matrix" ? (
            <DomainRegistryMap 
              onSelectDomain={handleSelectDomain}
              activeDomainSlug={selectedDomain.slug}
            />
          ) : (
            <>
              {selectedDomain.slug === "connector" && (
                <IntegrationsView onSignalTwin={handleTwinSignal} />
              )}
              {selectedDomain.slug === "auth" && (
                <AuthProjectionView domain={selectedDomain} onSignalTwin={handleTwinSignal} />
              )}
              {selectedDomain.slug === "mcp" && (
                <McpProjectionView domain={selectedDomain} onSignalTwin={handleTwinSignal} />
              )}
              {selectedDomain.slug === "docs" && (
                <DocsProjectionView domain={selectedDomain} onSignalTwin={handleTwinSignal} />
              )}
              {selectedDomain.slug === "brandstore" && (
                <BrandstoreProjectionView domain={selectedDomain} onSignalTwin={handleTwinSignal} />
              )}
              {selectedDomain.slug === "orgmemory" && (
                <OrgMemoryProjectionView domain={selectedDomain} onSignalTwin={handleTwinSignal} />
              )}
              {![
                "connector",
                "auth",
                "mcp",
                "docs",
                "brandstore",
                "orgmemory",
              ].includes(selectedDomain.slug) && (
                <GenericProjectionView domain={selectedDomain} onSignalTwin={handleTwinSignal} />
              )}
            </>
          )}
        </main>
      </div>

      {/* 3. RIGHT PANEL: COGNITIVE TWIN */}
      <aside className="w-80 border-l border-border bg-card/40 flex flex-col justify-between shrink-0">
        <div className="h-16 px-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-primary/20 text-primary flex items-center justify-center">
              <Bot className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-bold text-xs tracking-tight">Cognitive Twin</h3>
              <p className="text-[9px] text-muted-foreground font-mono">`{selectedDomain.slug}` Context</p>
            </div>
          </div>
          <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            SYNCED
          </span>
        </div>

        {/* Proactive Suggestion Pill */}
        {selectedDomain.twinPromptSuggestion && (
          <div className="p-3 bg-primary/5 border-b border-border/80">
            <p className="text-[10px] font-semibold text-primary uppercase font-mono mb-1">
              Context Recommendation
            </p>
            <button
              onClick={() => {
                setInputMessage(selectedDomain.twinPromptSuggestion);
              }}
              className="text-left text-[11px] text-muted-foreground hover:text-foreground bg-muted/40 p-2 rounded-lg border border-border/60 transition-colors w-full">
              &ldquo;{selectedDomain.twinPromptSuggestion}&rdquo;
            </button>
          </div>
        )}

        {/* Message stream */}
        <div className="flex-1 p-3 space-y-2.5 overflow-y-auto">
          {twinMessages.map((msg, idx) => (
            <div 
              key={idx} 
              className={`p-3 rounded-xl text-xs leading-relaxed space-y-1 ${
                msg.sender === "twin" 
                  ? "bg-card border border-border text-foreground" 
                  : "bg-primary text-primary-foreground ml-4"
              }`}>
              <div className="flex items-center justify-between opacity-60 text-[9px] font-mono">
                <span>{msg.sender === "twin" ? "Twin Coworker" : "Operator"}</span>
                <span>{msg.time}</span>
              </div>
              <p className="text-[11px]">{msg.text}</p>
            </div>
          ))}
        </div>

        {/* Input box */}
        <form onSubmit={handleSendTwinMessage} className="p-3 border-t border-border bg-card/60">
          <div className="relative">
            <input 
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={`Ask Twin about ${selectedDomain.name}...`}
              className="w-full h-9 rounded-xl border border-border bg-background pl-3 pr-9 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <button 
              type="submit" 
              className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity">
              <Send className="h-3 w-3" />
            </button>
          </div>
        </form>
      </aside>

      {/* Quick Domain Switcher Modal (Cmd+K) */}
      <QuickDomainSwitcher
        isOpen={isSwitcherOpen}
        onClose={() => setIsSwitcherOpen(false)}
        currentSlug={selectedDomain.slug}
        onSelectDomain={handleSelectDomain}
      />

    </div>
  );
}
