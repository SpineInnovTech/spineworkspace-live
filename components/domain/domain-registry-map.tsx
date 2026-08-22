"use client";

import React, { useState, useMemo } from "react";
import { 
  Globe, 
  Layers, 
  Search, 
  ArrowUpRight, 
  Shield, 
  Activity, 
  Cpu, 
  Database,
  ExternalLink,
  CheckCircle2,
  Copy,
  Check,
  Zap,
  Sparkles
} from "lucide-react";
import { DOMAIN_REGISTRY, DomainEntry, DomainLayer, LAYER_METADATA } from "@/lib/domain-registry";
import { DomainIcon } from "@/lib/icon-resolver";

interface DomainRegistryMapProps {
  onSelectDomain: (domain: DomainEntry) => void;
  activeDomainSlug: string;
}

export function DomainRegistryMap({ onSelectDomain, activeDomainSlug }: DomainRegistryMapProps) {
  const [filterLayer, setFilterLayer] = useState<DomainLayer | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return DOMAIN_REGISTRY.filter((d) => {
      const matchLayer = filterLayer === "ALL" || d.layer === filterLayer;
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        d.slug.toLowerCase().includes(q) ||
        d.subdomain.toLowerCase().includes(q) ||
        d.name.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q);
      return matchLayer && matchSearch;
    });
  }, [filterLayer, searchQuery]);

  const handleCopySubdomain = (e: React.MouseEvent, subdomain: string, slug: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(subdomain);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(null), 1500);
  };

  const layersList: Array<DomainLayer> = ["Auth", "External", "Common", "Internal"];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-6 bg-gradient-to-r from-card to-card/60 border border-border rounded-2xl relative overflow-hidden shadow-lg">
        <div className="absolute right-0 top-0 bottom-0 w-96 bg-primary/5 blur-3xl pointer-events-none"></div>
        <div className="relative z-10 space-y-3">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-primary/10 text-primary border border-primary/20">
              CANONICAL DOMAIN REGISTRY
            </span>
            <span className="text-xs text-muted-foreground font-mono">
              29 Subdomains • 4 Core Architectural Layers
            </span>
          </div>

          <h2 className="text-2xl font-extrabold text-foreground tracking-tight">
            IntegrateWise Complete Domain Infrastructure
          </h2>
          <p className="text-xs text-muted-foreground max-w-3xl leading-relaxed">
            Every surface is a compiled projection over the Adaptive Spine. No surface owns its own database.
            Subdomains route through the single authenticated Spine Workspace runtime with zero token materialization and governed capability execution.
          </p>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3 bg-muted/40 rounded-xl border border-border/80">
              <p className="text-[10px] text-muted-foreground uppercase font-mono">Auth Layer</p>
              <p className="text-lg font-bold text-purple-400">1 Domain</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">One Access Authority</p>
            </div>
            <div className="p-3 bg-muted/40 rounded-xl border border-border/80">
              <p className="text-[10px] text-muted-foreground uppercase font-mono">External Workbenches</p>
              <p className="text-lg font-bold text-blue-400">15 Domains</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">Role & Dept Projections</p>
            </div>
            <div className="p-3 bg-muted/40 rounded-xl border border-border/80">
              <p className="text-[10px] text-muted-foreground uppercase font-mono">Common Services</p>
              <p className="text-lg font-bold text-emerald-400">6 Domains</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">Connectors, MCP, Admin</p>
            </div>
            <div className="p-3 bg-muted/40 rounded-xl border border-border/80">
              <p className="text-[10px] text-muted-foreground uppercase font-mono">Internal & Memory</p>
              <p className="text-lg font-bold text-amber-400">6 Domains</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">Docs, Brand, Vector Memory</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-card/60 border border-border p-3 rounded-xl">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            onClick={() => setFilterLayer("ALL")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              filterLayer === "ALL"
                ? "bg-primary text-primary-foreground"
                : "bg-muted/60 text-muted-foreground hover:text-foreground"
            }`}>
            All 29 Domains
          </button>
          {layersList.map((layer) => (
            <button
              key={layer}
              onClick={() => setFilterLayer(layer)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                filterLayer === layer
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/60 text-muted-foreground hover:text-foreground"
              }`}>
              <span>{layer}</span>
              <span className="text-[10px] font-mono opacity-80">({LAYER_METADATA[layer].count})</span>
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search slug key, name, or domain..."
            className="w-full h-8 pl-8 pr-3 bg-background border border-border rounded-lg text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      {/* Layer Group Sections */}
      {layersList
        .filter((l) => filterLayer === "ALL" || filterLayer === l)
        .map((layer) => {
          const layerDomains = filtered.filter((d) => d.layer === layer);
          if (layerDomains.length === 0) return null;

          return (
            <div key={layer} className="space-y-3">
              <div className="flex items-center justify-between border-b border-border/80 pb-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-foreground tracking-tight">
                    {LAYER_METADATA[layer].label}
                  </h3>
                  <span className="text-xs text-muted-foreground font-mono">
                    ({layerDomains.length} of {LAYER_METADATA[layer].count})
                  </span>
                </div>
                <span className="text-xs text-muted-foreground hidden sm:inline">
                  {LAYER_METADATA[layer].description}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {layerDomains.map((domain) => {
                  const isActive = domain.slug === activeDomainSlug;
                  return (
                    <div
                      key={domain.slug}
                      onClick={() => onSelectDomain(domain)}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer group relative flex flex-col justify-between ${
                        isActive
                          ? "bg-primary/10 border-primary shadow-md ring-1 ring-primary/40"
                          : "bg-card/70 border-border/80 hover:bg-card hover:border-primary/50 hover:shadow-md"
                      }`}>
                      <div>
                        {/* Top Card Bar */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className={`p-2 rounded-lg ${
                              isActive ? "bg-primary text-primary-foreground" : "bg-muted text-primary group-hover:bg-primary/20"
                            }`}>
                              <DomainIcon name={domain.icon} className="h-4 w-4" />
                            </div>
                            <div>
                              <h4 className="font-bold text-xs text-foreground group-hover:text-primary transition-colors">
                                {domain.name}
                              </h4>
                              <p className="text-[10px] text-muted-foreground font-mono">
                                {domain.category}
                              </p>
                            </div>
                          </div>

                          {isActive && (
                            <span className="px-2 py-0.5 rounded bg-primary text-primary-foreground text-[10px] font-mono font-bold">
                              OPEN
                            </span>
                          )}
                        </div>

                        {/* Domain Subdomain & Slug Pill */}
                        <div className="mt-3 p-2 rounded-lg bg-muted/40 border border-border/60 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[11px] font-mono font-bold text-primary">
                                `{domain.slug}`
                              </span>
                            </div>
                            <p className="text-[10px] text-muted-foreground font-mono truncate">
                              {domain.subdomain}
                            </p>
                          </div>
                          
                          <button
                            onClick={(e) => handleCopySubdomain(e, domain.subdomain, domain.slug)}
                            className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground shrink-0"
                            title="Copy full domain">
                            {copiedSlug === domain.slug ? (
                              <Check className="h-3 w-3 text-emerald-400" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </button>
                        </div>

                        {/* Description */}
                        <p className="text-[11px] text-muted-foreground mt-2.5 line-clamp-2 leading-relaxed">
                          {domain.description}
                        </p>
                      </div>

                      {/* Bottom Key Metric Indicator */}
                      <div className="mt-3 pt-2.5 border-t border-border/60 flex items-center justify-between text-[11px]">
                        <span className="text-muted-foreground text-[10px]">Primary Metric</span>
                        <span className="font-mono font-bold text-foreground">
                          {domain.primaryMetrics[0]?.label}: <span className="text-primary">{domain.primaryMetrics[0]?.value}</span>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
    </div>
  );
}
