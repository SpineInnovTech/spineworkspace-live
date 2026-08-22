"use client";

import React, { useState } from "react";
import { 
  Lock, 
  Copy, 
  Check, 
  ExternalLink, 
  RefreshCw, 
  Layers, 
  Search,
  Globe,
  ArrowRight,
  ShieldCheck,
  ChevronDown
} from "lucide-react";
import { DomainEntry, DomainLayer } from "@/lib/domain-registry";
import { DomainIcon } from "@/lib/icon-resolver";

interface DomainUrlBarProps {
  currentDomain: DomainEntry;
  onSelectDomain: (domain: DomainEntry) => void;
  onOpenSwitcher: () => void;
}

const LAYER_COLORS: Record<DomainLayer, { bg: string; text: string; border: string }> = {
  Auth: { bg: "bg-purple-500/10", text: "text-purple-400", border: "border-purple-500/30" },
  External: { bg: "bg-blue-500/10", text: "text-blue-400", border: "border-blue-500/30" },
  Common: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/30" },
  Internal: { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/30" },
};

export function DomainUrlBar({ currentDomain, onSelectDomain, onOpenSwitcher }: DomainUrlBarProps) {
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fullUrl = `https://${currentDomain.subdomain}`;
  const layerStyle = LAYER_COLORS[currentDomain.layer];

  const handleCopy = () => {
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  return (
    <div className="w-full bg-card/60 border-b border-border px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
      {/* Left: Navigation Controls & URL Pill */}
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <button
          onClick={onOpenSwitcher}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-muted hover:bg-muted/80 text-foreground font-medium transition-colors border border-border shrink-0"
          title="Switch Subdomain (Cmd+K)">
          <DomainIcon name={currentDomain.icon} className="h-3.5 w-3.5 text-primary" />
          <span className="font-mono font-semibold text-[11px]">{currentDomain.slug}</span>
          <ChevronDown className="h-3 w-3 text-muted-foreground ml-0.5" />
        </button>

        {/* Browser URL Input Simulation */}
        <div className="flex-1 flex items-center gap-2 bg-background/90 border border-border/80 rounded-xl px-3 py-1.5 shadow-inner">
          <Lock className="h-3 w-3 text-emerald-400 shrink-0" />
          <span className="text-muted-foreground font-mono text-[11px] select-none">https://</span>
          <span className="text-foreground font-mono font-semibold text-[11px] truncate">
            {currentDomain.subdomain}
          </span>
          <span className="text-muted-foreground/50 font-mono text-[11px]">/workspace/active</span>

          <div className="ml-auto flex items-center gap-1 shrink-0">
            <button
              onClick={handleCopy}
              className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              title="Copy URL">
              {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
            </button>
            <button
              onClick={handleRefresh}
              className={`p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors ${
                refreshing ? "animate-spin text-primary" : ""
              }`}
              title="Refresh Projection State">
              <RefreshCw className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Right: Layer Pill, Edge Latency, Registry Quick Link */}
      <div className="flex items-center gap-2 shrink-0">
        <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md border ${layerStyle.bg} ${layerStyle.text} ${layerStyle.border}`}>
          {currentDomain.layer} Layer
        </span>
        
        <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-muted/40 border border-border text-[10px] font-mono text-muted-foreground">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>CF Edge: 12ms</span>
        </div>

        <button
          onClick={onOpenSwitcher}
          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 font-medium text-[11px] transition-colors">
          <Globe className="h-3 w-3" />
          <span>All 29 Domains</span>
        </button>
      </div>
    </div>
  );
}
