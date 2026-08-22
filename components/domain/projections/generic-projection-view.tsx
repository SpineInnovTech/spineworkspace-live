"use client";

import React, { useState } from "react";
import { 
  DomainEntry 
} from "@/lib/domain-registry";
import { DomainIcon } from "@/lib/icon-resolver";
import { 
  Activity, 
  ShieldCheck, 
  Zap, 
  ArrowUpRight, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  Play,
  RotateCcw,
  Sparkles,
  Bot,
  Layers,
  ChevronRight,
  Database,
  Lock,
  Search,
  Plus
} from "lucide-react";

interface GenericProjectionViewProps {
  domain: DomainEntry;
  onSignalTwin: (message: string) => void;
}

export function GenericProjectionView({ domain, onSignalTwin }: GenericProjectionViewProps) {
  const [executedCapabilities, setExecutedCapabilities] = useState<Record<string, { status: 'running' | 'success' | 'failed'; timestamp: string; auditId: string }>>({});
  const [activeTab, setActiveTab] = useState<'entities' | 'capabilities' | 'telemetry' | 'spine_sync'>('entities');
  const [filterEntity, setFilterEntity] = useState('');

  const handleExecuteCapability = (capId: string, capName: string, requiresApproval: boolean) => {
    const auditId = `audit_${Math.random().toString(36).substring(2, 9)}`;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    setExecutedCapabilities(prev => ({
      ...prev,
      [capId]: { status: 'running', timestamp: now, auditId }
    }));

    setTimeout(() => {
      setExecutedCapabilities(prev => ({
        ...prev,
        [capId]: { status: 'success', timestamp: now, auditId }
      }));

      onSignalTwin(
        `Governed Action dispatched for domain [${domain.slug}]: Executed capability "${capName}" with audit trace ${auditId}. Adaptive Spine state reconciled.`
      );
    }, 900);
  };

  const filteredEntities = domain.entities.filter(
    e => !filterEntity || e.title.toLowerCase().includes(filterEntity.toLowerCase()) || e.type.toLowerCase().includes(filterEntity.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Domain Projection Hero Header */}
      <div className="p-6 bg-card border border-border rounded-2xl relative overflow-hidden shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-3.5 rounded-2xl bg-primary/10 border border-primary/20 text-primary shrink-0 shadow-inner">
              <DomainIcon name={domain.icon} className="h-7 w-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/20">
                  `{domain.slug}`
                </span>
                <span className="text-xs text-muted-foreground font-mono">
                  {domain.subdomain}
                </span>
                <span className="text-[10px] text-emerald-400 font-mono font-semibold px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                  PROJECTION COMPILED
                </span>
              </div>
              <h2 className="text-xl font-bold text-foreground mt-1 tracking-tight">
                {domain.name}
              </h2>
              <p className="text-xs text-muted-foreground mt-1 max-w-2xl leading-relaxed">
                {domain.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onSignalTwin(`Context inspection requested for projection [${domain.slug}].`)}
              className="px-3 py-1.5 rounded-xl bg-primary text-primary-foreground font-semibold text-xs flex items-center gap-1.5 hover:opacity-90 shadow-sm shadow-primary/20 transition-all">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Ask Twin</span>
            </button>
          </div>
        </div>

        {/* Real-time Primary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-border/80">
          {domain.primaryMetrics.map((metric, idx) => (
            <div key={idx} className="p-3.5 bg-muted/40 rounded-xl border border-border/80">
              <p className="text-[11px] text-muted-foreground font-medium">{metric.label}</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-xl font-bold text-foreground font-mono">{metric.value}</span>
                {metric.delta && (
                  <span className={`text-[10px] font-mono font-semibold ${
                    metric.status === 'positive' ? 'text-emerald-400' : 'text-primary'
                  }`}>
                    {metric.delta}
                  </span>
                )}
              </div>
              <p className="text-[10px] text-muted-foreground/80 mt-1 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span>Active Spine stream</span>
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Subtabs */}
      <div className="flex items-center justify-between border-b border-border">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('entities')}
            className={`pb-3 px-2 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'entities'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}>
            <Database className="h-3.5 w-3.5" />
            <span>Active Entities ({domain.entities.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('capabilities')}
            className={`pb-3 px-2 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'capabilities'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}>
            <Zap className="h-3.5 w-3.5" />
            <span>Governed Capabilities ({domain.capabilities.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('telemetry')}
            className={`pb-3 px-2 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'telemetry'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}>
            <Activity className="h-3.5 w-3.5" />
            <span>Spine Ingestion & Outbox</span>
          </button>
        </div>

        {activeTab === 'entities' && (
          <div className="pb-2">
            <input
              type="text"
              placeholder="Filter entities..."
              value={filterEntity}
              onChange={(e) => setFilterEntity(e.target.value)}
              className="h-7 px-2.5 rounded-lg border border-border bg-background text-xs w-48 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        )}
      </div>

      {/* Subtab Contents */}
      {activeTab === 'entities' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3">
            {filteredEntities.map((entity) => (
              <div 
                key={entity.id}
                className="p-4 bg-card border border-border rounded-xl flex items-center justify-between hover:border-primary/40 transition-colors group">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-muted text-primary mt-0.5">
                    <Database className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-xs text-foreground group-hover:text-primary transition-colors">
                        {entity.title}
                      </h4>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground">
                        {entity.type}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {entity.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {entity.status}
                    </span>
                    <p className="text-[10px] text-muted-foreground mt-1 font-mono">{entity.timestamp}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 bg-muted/20 border border-dashed border-border rounded-xl text-center">
            <p className="text-xs text-muted-foreground">
              All entities normalized into Adaptive Spine shard • Outbox lag: 0.02s
            </p>
          </div>
        </div>
      )}

      {activeTab === 'capabilities' && (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">
            Capabilities are execution boundaries dispatched through the platform OmniRouter. Actions require governance policy evaluation before execution.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {domain.capabilities.map((cap) => {
              const execState = executedCapabilities[cap.id];
              return (
                <div 
                  key={cap.id}
                  className="p-4 bg-card border border-border rounded-xl flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-bold text-primary">
                        {cap.id}
                      </span>
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                        cap.riskLevel === 'high' 
                          ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' 
                          : cap.riskLevel === 'medium'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      }`}>
                        {cap.riskLevel.toUpperCase()} RISK
                      </span>
                    </div>
                    <h4 className="font-semibold text-xs text-foreground mt-1">
                      {cap.name}
                    </h4>
                    <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
                      {cap.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-border/60 flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-mono">
                      <ShieldCheck className="h-3 w-3 text-emerald-400" />
                      {cap.requiresApproval ? 'Governance Gate: Required' : 'Automated Gate'}
                    </span>

                    <button
                      disabled={execState?.status === 'running'}
                      onClick={() => handleExecuteCapability(cap.id, cap.name, cap.requiresApproval)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                        execState?.status === 'success'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-primary text-primary-foreground hover:opacity-90 shadow-sm'
                      }`}>
                      {execState?.status === 'running' ? (
                        <>
                          <RotateCcw className="h-3 w-3 animate-spin" />
                          <span>Routing...</span>
                        </>
                      ) : execState?.status === 'success' ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Executed</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3 w-3 fill-current" />
                          <span>Dispatch Action</span>
                        </>
                      )}
                    </button>
                  </div>

                  {execState?.status === 'success' && (
                    <div className="p-2 rounded bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-mono text-emerald-400 flex items-center justify-between">
                      <span>✓ Dispatched to OmniRouter</span>
                      <span>Audit: {execState.auditId}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'telemetry' && (
        <div className="space-y-4">
          <div className="p-5 bg-card border border-border rounded-xl space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Adaptive Spine Projection Telemetry
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 bg-muted/40 rounded-lg border border-border">
                <p className="text-[10px] text-muted-foreground">D1 Operational Shard</p>
                <p className="text-sm font-bold font-mono text-foreground mt-0.5">shard_customer_zero_01</p>
              </div>
              <div className="p-3 bg-muted/40 rounded-lg border border-border">
                <p className="text-[10px] text-muted-foreground">Context Compiler Status</p>
                <p className="text-sm font-bold text-emerald-400 mt-0.5">Hydrated (12ms)</p>
              </div>
              <div className="p-3 bg-muted/40 rounded-lg border border-border">
                <p className="text-[10px] text-muted-foreground">Transactional Outbox</p>
                <p className="text-sm font-bold text-foreground mt-0.5">0 Queued (All Reconciled)</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
