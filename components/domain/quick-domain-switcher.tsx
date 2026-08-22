"use client";

import React, { useState, useEffect, useMemo } from "react";
import { 
  Search, 
  X, 
  Globe, 
  ArrowUpRight, 
  Check, 
  Layers, 
  Shield, 
  ExternalLink,
  ChevronRight,
  Filter
} from "lucide-react";
import { DOMAIN_REGISTRY, DomainEntry, DomainLayer, LAYER_METADATA } from "@/lib/domain-registry";
import { DomainIcon } from "@/lib/icon-resolver";

interface QuickDomainSwitcherProps {
  isOpen: boolean;
  onClose: () => void;
  currentSlug: string;
  onSelectDomain: (domain: DomainEntry) => void;
}

export function QuickDomainSwitcher({ isOpen, onClose, currentSlug, onSelectDomain }: QuickDomainSwitcherProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLayer, setSelectedLayer] = useState<DomainLayer | "ALL">("ALL");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Open handled by parent or state
        }
      }
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const filteredDomains = useMemo(() => {
    return DOMAIN_REGISTRY.filter((d) => {
      const matchesLayer = selectedLayer === "ALL" || d.layer === selectedLayer;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        d.slug.toLowerCase().includes(q) ||
        d.subdomain.toLowerCase().includes(q) ||
        d.name.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q);
      return matchesLayer && matchesSearch;
    });
  }, [searchQuery, selectedLayer]);

  if (!isOpen) return null;

  const layers: Array<DomainLayer | "ALL"> = ["ALL", "Auth", "External", "Common", "Internal"];

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-24 p-4 animate-in fade-in duration-150">
      <div 
        className="w-full max-w-3xl bg-card border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}>
        
        {/* Header Search Bar */}
        <div className="p-4 border-b border-border bg-card/80 flex items-center gap-3">
          <Search className="h-5 w-5 text-muted-foreground shrink-0" />
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search 29 subdomains (e.g., 'sales', 'mcp', 'productengineering', 'docs')..."
            className="flex-1 bg-transparent border-none text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="p-1 text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="px-2 py-1 text-xs bg-muted hover:bg-muted/80 text-muted-foreground rounded-lg border border-border">
            ESC
          </button>
        </div>

        {/* Layer Filters */}
        <div className="px-4 py-2 bg-muted/30 border-b border-border flex items-center gap-1.5 overflow-x-auto text-xs">
          <span className="text-[11px] text-muted-foreground font-medium mr-1 flex items-center gap-1">
            <Filter className="h-3 w-3" /> Layer:
          </span>
          {layers.map((layer) => {
            const count = layer === "ALL" ? DOMAIN_REGISTRY.length : LAYER_METADATA[layer]?.count;
            return (
              <button
                key={layer}
                onClick={() => setSelectedLayer(layer)}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all text-[11px] flex items-center gap-1.5 whitespace-nowrap ${
                  selectedLayer === layer
                    ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20"
                    : "bg-muted/60 text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}>
                <span>{layer === "ALL" ? "All Domains" : layer}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  selectedLayer === layer ? "bg-white/20 text-white" : "bg-card text-muted-foreground"
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Domain List Grid */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {filteredDomains.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground space-y-2">
              <Globe className="h-8 w-8 mx-auto opacity-40" />
              <p className="text-sm font-medium">No matching subdomains found</p>
              <p className="text-xs">Try searching for slug key (e.g., &apos;productengineering&apos;, &apos;finance-revops&apos;, &apos;auth&apos;)</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {filteredDomains.map((domain) => {
                const isSelected = domain.slug === currentSlug;
                return (
                  <button
                    key={domain.slug}
                    onClick={() => {
                      onSelectDomain(domain);
                      onClose();
                    }}
                    className={`p-3 rounded-xl border text-left transition-all flex items-start gap-3 group relative ${
                      isSelected
                        ? "bg-primary/10 border-primary shadow-sm"
                        : "bg-card/40 border-border/70 hover:bg-muted/50 hover:border-primary/40"
                    }`}>
                    <div className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                      isSelected ? "bg-primary text-primary-foreground" : "bg-muted text-primary group-hover:bg-primary/20"
                    }`}>
                      <DomainIcon name={domain.icon} className="h-4 w-4" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="font-semibold text-xs text-foreground truncate group-hover:text-primary transition-colors">
                          {domain.name}
                        </span>
                        {isSelected ? (
                          <span className="text-[10px] bg-primary text-primary-foreground font-mono font-bold px-1.5 py-0.5 rounded">
                            ACTIVE
                          </span>
                        ) : (
                          <span className="text-[10px] text-muted-foreground font-mono opacity-60">
                            {domain.layer}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-[11px] font-mono text-primary font-semibold">
                          `{domain.slug}`
                        </span>
                        <span className="text-muted-foreground text-[10px] truncate">
                          • {domain.subdomain}
                        </span>
                      </div>

                      <p className="text-[11px] text-muted-foreground line-clamp-1 mt-1">
                        {domain.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Info */}
        <div className="p-3 bg-muted/20 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground">
          <span>Showing {filteredDomains.length} of 29 canonical domains</span>
          <span className="font-mono">Press <kbd className="px-1 py-0.5 rounded bg-muted border border-border">Cmd+K</kbd> anytime to toggle</span>
        </div>
      </div>
    </div>
  );
}
