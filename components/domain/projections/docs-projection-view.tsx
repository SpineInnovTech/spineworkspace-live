"use client";

import React, { useState } from "react";
import { 
  BookOpen, 
  Search, 
  Code2, 
  Layers, 
  FileText, 
  Terminal, 
  ExternalLink, 
  Copy, 
  Check,
  ChevronRight,
  ShieldCheck
} from "lucide-react";
import { DomainEntry } from "@/lib/domain-registry";

export function DocsProjectionView({ domain, onSignalTwin }: { domain: DomainEntry; onSignalTwin: (msg: string) => void }) {
  const [selectedDoc, setSelectedDoc] = useState("adr_009");
  const [copied, setCopied] = useState(false);

  const docs = [
    {
      id: "adr_009",
      title: "ADR 009: Canonical Storage Authority",
      category: "Architecture Decisions",
      date: "Aug 2026",
      summary: "Defines Neon control-plane metadata + isolated Cloudflare D1 operational Spine shards per tenant.",
      content: `# ADR 009: Canonical Storage Authority

## Status
Accepted / Canonical Standard

## Context
IntegrateWise requires a multi-tenant operational continuity substrate that combines globally distributed low-latency edge reads with transactional isolation.

## Decision
1. **Control-Plane Authority**: Neon PostgreSQL maintains tenant directory, cryptographic JWKS keys, and billing ledger.
2. **Operational Spine Substrate**: Cloudflare D1 hosts per-tenant isolated shards containing normalized Spine entities, events, relationships, and transactional outbox.
3. **Projection Invariant**: UI surfaces never query databases directly. The Spine is the contract; workbenches are the rendering.`
    },
    {
      id: "rfc_oauth",
      title: "RFC 8414: OAuth 2.0 Token Decoupling & Vault Specification",
      category: "Security & Protocols",
      date: "Aug 2026",
      summary: "Strict zero token materialization in workspace frontend bundles. All tokens stored in connection vault.",
      content: `# RFC 8414 & Descope Connection Vault Architecture

## Security Principle: Zero Token Materialization
- Workspace code & browser bundles NEVER see raw OAuth \`access_token\` or \`refresh_token\`.
- All tokens are vaulted inside the connection provider boundary.
- The workspace stores only an opaque \`authorizationRef\` (e.g. \`descope:github:auth_98124f\`).

## Flow Sequence:
1. Client initiates OAuth with PKCE S256 challenge + HMAC-SHA256 signed state.
2. Provider redirects with authorization code.
3. Edge gateway exchanges code for tokens, vaults them, and returns an immutable \`authorizationRef\` to the tenant shard.`
    },
    {
      id: "workbench_doctrine",
      title: "The Workbench Doctrine & 29 Subdomain IA Map",
      category: "Design System & Projections",
      date: "Aug 2026",
      summary: "Why multi-product SaaS is obsolete: 29 canonical subdomains mapped across 4 architectural layers.",
      content: `# The IntegrateWise Workbench Doctrine

## The One Invariant
Every UI surface is a projection over the Spine; no surface owns its own database. The Spine is the contract and the Workbench is the rendering.

## 4 Architectural Layers:
1. **Auth Layer (1)**: \`auth.spineworkspace.com\`
2. **External Workbenches (15)**: \`account-success\`, \`sales\`, \`productengineering\`, \`ops\`, etc.
3. **Common Services (6)**: \`onboarding\`, \`connector\`, \`platform\`, \`mcp\`, \`marketplace\`, \`admin\`
4. **Internal Reference (6)**: \`docs\`, \`brandstore\`, \`orgmemory\`, \`portfolio\`, \`changelog\`, \`blog\``
    }
  ];

  const activeDocData = docs.find(d => d.id === selectedDoc) || docs[0];

  const handleCopyCode = () => {
    navigator.clipboard.writeText(activeDocData.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Docs Header */}
      <div className="p-6 bg-card border border-border rounded-2xl relative overflow-hidden shadow-lg">
        <div className="flex items-start gap-4">
          <div className="p-3.5 bg-blue-500/10 text-blue-400 rounded-2xl border border-blue-500/20">
            <BookOpen className="h-7 w-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                `docs`
              </span>
              <span className="text-xs text-muted-foreground font-mono">
                docs.spineworkspace.com
              </span>
              <span className="text-[10px] text-blue-400 font-mono font-semibold px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20">
                CANONICAL SSOT
              </span>
            </div>
            <h2 className="text-xl font-bold text-foreground mt-1">
              Architecture & Developer Documentation
            </h2>
            <p className="text-xs text-muted-foreground mt-1 max-w-2xl leading-relaxed">
              Platform specifications, architectural decisions records (ADRs), API schemas, and RFC 8414 token vault security guidelines.
            </p>
          </div>
        </div>
      </div>

      {/* Docs Navigation & Reader Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left: Document List */}
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
            Canonical Specifications
          </p>
          {docs.map((doc) => (
            <button
              key={doc.id}
              onClick={() => {
                setSelectedDoc(doc.id);
                onSignalTwin(`Viewing documentation: "${doc.title}". Ask Twin for clarification if needed.`);
              }}
              className={`w-full p-3 rounded-xl border text-left text-xs transition-all space-y-1 ${
                selectedDoc === doc.id
                  ? "bg-primary/10 border-primary text-foreground shadow-sm"
                  : "bg-card/40 border-border text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              }`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-primary font-semibold">{doc.category}</span>
                <span className="text-[10px] text-muted-foreground font-mono">{doc.date}</span>
              </div>
              <h4 className="font-bold text-xs text-foreground">{doc.title}</h4>
              <p className="text-[11px] text-muted-foreground line-clamp-2">{doc.summary}</p>
            </button>
          ))}
        </div>

        {/* Right: Markdown Viewer */}
        <div className="md:col-span-2 p-6 bg-card border border-border rounded-2xl flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <span className="text-[10px] font-mono uppercase text-primary font-bold">
                  {activeDocData.category}
                </span>
                <h3 className="text-base font-bold text-foreground mt-0.5">
                  {activeDocData.title}
                </h3>
              </div>
              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-muted text-muted-foreground hover:text-foreground text-xs font-mono border border-border">
                {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                <span>{copied ? "Copied" : "Copy Raw"}</span>
              </button>
            </div>

            <div className="mt-4 p-4 bg-background border border-border rounded-xl font-mono text-xs text-foreground/90 whitespace-pre-wrap leading-relaxed overflow-x-auto max-h-[440px]">
              {activeDocData.content}
            </div>
          </div>

          <div className="p-3 bg-muted/20 border border-border rounded-xl flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Verified in CI/CD pipeline</span>
            <span className="font-mono">Repository: integratewise/workspace</span>
          </div>
        </div>
      </div>
    </div>
  );
}
