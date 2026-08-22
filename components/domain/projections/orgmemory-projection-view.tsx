"use client";

import React, { useState } from "react";
import { 
  BrainCircuit, 
  Search, 
  Sparkles, 
  CheckCircle2, 
  History, 
  Layers, 
  Database, 
  RotateCcw,
  ArrowRight
} from "lucide-react";
import { DomainEntry } from "@/lib/domain-registry";

export function OrgMemoryProjectionView({ domain, onSignalTwin }: { domain: DomainEntry; onSignalTwin: (msg: string) => void }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Array<{ id: string; title: string; score: number; date: string; rationale: string }>>([
    {
      id: "dec_01",
      title: "Decision: Consolidate 15 apps into unified web runtime with 29 subdomains",
      score: 0.98,
      date: "Aug 22, 2026",
      rationale: "Eliminated cross-origin iframe latency and unified all domain surfaces as declarative projections compiled over the Adaptive Spine substrate."
    },
    {
      id: "dec_02",
      title: "Decision: Zero Token Materialization in OAuth 2.0 Connection Vault",
      score: 0.94,
      date: "Aug 20, 2026",
      rationale: "Enforces zero-trust boundary. Raw tokens remain encrypted in the vault; tenant shards only hold opaque authorizationRefs."
    },
    {
      id: "dec_03",
      title: "Decision: D1 Operational Spine Shards per Tenant with Neon Control-Plane",
      score: 0.91,
      date: "Aug 15, 2026",
      rationale: "Adopted ADR 009 to deliver 4ms edge reads via Cloudflare D1 while retaining centralized billing and JWKS authority in Neon."
    }
  ]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setTimeout(() => {
      setIsSearching(false);
      onSignalTwin(`Vector search query executed in OrgMemory: "${searchQuery}". Found semantic matches with >0.85 cosine similarity.`);
    }, 500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 bg-card border border-border rounded-2xl relative overflow-hidden shadow-lg">
        <div className="flex items-start gap-4">
          <div className="p-3.5 bg-purple-500/10 text-purple-400 rounded-2xl border border-purple-500/20">
            <BrainCircuit className="h-7 w-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20">
                `orgmemory`
              </span>
              <span className="text-xs text-muted-foreground font-mono">
                orgmemory.spineworkspace.com
              </span>
              <span className="text-[10px] text-purple-400 font-mono font-semibold px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/20">
                EPISODIC TRUTH & DECISIONS
              </span>
            </div>
            <h2 className="text-xl font-bold text-foreground mt-1">
              Organizational Memory & Vector Knowledge
            </h2>
            <p className="text-xs text-muted-foreground mt-1 max-w-2xl leading-relaxed">
              Historical executive decisions, project post-mortems, meeting rationales, and institutional knowledge vectorized with Cloudflare Vectorize.
            </p>
          </div>
        </div>

        {/* Search input */}
        <form onSubmit={handleSearch} className="mt-6 flex gap-2">
          <div className="relative flex-1">
            <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ask vector memory (e.g. 'Why did we choose Cloudflare D1 over standard Postgres?')..."
              className="w-full h-10 pl-10 pr-4 bg-background border border-border rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-purple-500 shadow-inner"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors shrink-0 shadow-sm shadow-purple-600/20">
            {isSearching ? <RotateCcw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            <span>Semantic Query</span>
          </button>
        </form>
      </div>

      {/* Vector Results */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Indexed Key Decisions ({searchResults.length})
          </h3>
          <span className="text-[10px] font-mono text-emerald-400">
            Vector embeddings synced (240k nodes)
          </span>
        </div>

        <div className="space-y-3">
          {searchResults.map((item) => (
            <div 
              key={item.id}
              className="p-4 bg-card border border-border rounded-xl space-y-2 hover:border-purple-500/40 transition-colors">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-xs text-foreground">
                  {item.title}
                </h4>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20">
                    Similarity: {Math.round(item.score * 100)}%
                  </span>
                  <span className="text-[10px] text-muted-foreground font-mono">{item.date}</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {item.rationale}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
