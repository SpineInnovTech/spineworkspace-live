"use client";

import React, { useState } from "react";
import { 
  Palette, 
  Copy, 
  Check, 
  Download, 
  Sparkles, 
  CheckCircle2, 
  Layers, 
  Sliders 
} from "lucide-react";
import { DomainEntry } from "@/lib/domain-registry";

export function BrandstoreProjectionView({ domain, onSignalTwin }: { domain: DomainEntry; onSignalTwin: (msg: string) => void }) {
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const tokens = [
    { name: "Obsidian Canvas", value: "#090a0f", hex: "#090a0f", role: "Background root token" },
    { name: "Dark Surface Card", value: "#11141f", hex: "#11141f", role: "Primary projection container" },
    { name: "Active Muted Surface", value: "#1e2436", hex: "#1e2436", role: "Hover and secondary container" },
    { name: "Precision Border", value: "#232a3d", hex: "#232a3d", role: "Structural hairline border" },
    { name: "IntegrateWise Blue", value: "#3b82f6", hex: "#3b82f6", role: "Action & link primary accent" },
    { name: "Operational Emerald", value: "#10b981", hex: "#10b981", role: "State synced & healthy indicator" },
  ];

  const handleCopy = (tokenVal: string, name: string) => {
    navigator.clipboard.writeText(tokenVal);
    setCopiedToken(name);
    setTimeout(() => setCopiedToken(null), 2000);
    onSignalTwin(`Copied design token ${name} (${tokenVal}) to clipboard.`);
  };

  return (
    <div className="space-y-6">
      {/* Brandstore Header */}
      <div className="p-6 bg-card border border-border rounded-2xl relative overflow-hidden shadow-lg">
        <div className="flex items-start gap-4">
          <div className="p-3.5 bg-amber-500/10 text-amber-400 rounded-2xl border border-amber-500/20">
            <Palette className="h-7 w-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                `brandstore`
              </span>
              <span className="text-xs text-muted-foreground font-mono">
                brandstore.spineworkspace.com
              </span>
              <span className="text-[10px] text-amber-400 font-mono font-semibold px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20">
                DESIGN TOKENS & ASSETS
              </span>
            </div>
            <h2 className="text-xl font-bold text-foreground mt-1">
              Design System & Brand Store
            </h2>
            <p className="text-xs text-muted-foreground mt-1 max-w-2xl leading-relaxed">
              Official design language primitives, Dark Glass visual tokens, mathematically proportioned border radii, and vector assets.
            </p>
          </div>
        </div>
      </div>

      {/* Color Palette Grid */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Core Semantic Color Tokens
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {tokens.map((token) => (
            <div 
              key={token.name}
              className="p-4 bg-card border border-border rounded-xl flex items-center justify-between hover:border-primary/40 transition-all group">
              <div className="flex items-center gap-3">
                <div 
                  className="w-10 h-10 rounded-lg border border-white/10 shadow-inner shrink-0" 
                  style={{ backgroundColor: token.hex }}
                />
                <div>
                  <h4 className="font-bold text-xs text-foreground group-hover:text-primary transition-colors">
                    {token.name}
                  </h4>
                  <p className="text-[10px] text-muted-foreground font-mono mt-0.5">{token.value}</p>
                  <p className="text-[10px] text-muted-foreground/70">{token.role}</p>
                </div>
              </div>

              <button
                onClick={() => handleCopy(token.value, token.name)}
                className="p-2 rounded-lg bg-muted/60 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                title="Copy Token Value">
                {copiedToken === token.name ? (
                  <Check className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Typography Tokens */}
      <div className="p-5 bg-card border border-border rounded-xl space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Typography Scale (Major Second 1.125 Ratio)
        </h3>

        <div className="space-y-2 text-xs">
          <div className="p-3 bg-muted/40 rounded-lg border border-border flex items-center justify-between">
            <span className="font-bold text-lg tracking-tight">Display Headline (24px / Bold / Tight tracking)</span>
            <span className="font-mono text-[10px] text-muted-foreground">font-bold text-lg</span>
          </div>
          <div className="p-3 bg-muted/40 rounded-lg border border-border flex items-center justify-between">
            <span className="font-semibold text-sm">Workbench Section Heading (14px / Semibold)</span>
            <span className="font-mono text-[10px] text-muted-foreground">font-semibold text-sm</span>
          </div>
          <div className="p-3 bg-muted/40 rounded-lg border border-border flex items-center justify-between">
            <span className="text-xs text-muted-foreground leading-relaxed">Regular Proportional Body Text (12-14px / Regular)</span>
            <span className="font-mono text-[10px] text-muted-foreground">text-xs text-muted-foreground</span>
          </div>
        </div>
      </div>
    </div>
  );
}
