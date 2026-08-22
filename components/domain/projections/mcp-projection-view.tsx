"use client";

import React, { useState } from "react";
import { 
  Terminal, 
  Play, 
  CheckCircle2, 
  Cpu, 
  Zap, 
  RotateCcw, 
  Code2, 
  Server, 
  Layers,
  ArrowRight,
  ShieldCheck
} from "lucide-react";
import { DomainEntry } from "@/lib/domain-registry";

export function McpProjectionView({ domain, onSignalTwin }: { domain: DomainEntry; onSignalTwin: (msg: string) => void }) {
  const [selectedTool, setSelectedTool] = useState("spine_query_entities");
  const [testPayload, setTestPayload] = useState('{\n  "projection": "sales",\n  "filter": { "stage": "qualified" },\n  "limit": 5\n}');
  const [rpcResponse, setRpcResponse] = useState<string | null>(null);
  const [executing, setExecuting] = useState(false);

  const tools = [
    {
      name: "spine_query_entities",
      server: "integratewise/mcp-spine-query",
      description: "Query indexed Spine entities and historical context across active projection schemas.",
      schema: '{ "type": "object", "properties": { "projection": { "type": "string" }, "limit": { "type": "number" } } }'
    },
    {
      name: "governed_action_invoke",
      server: "integratewise/mcp-governed-actions",
      description: "Trigger a verified capability invocation with Zero-Trust policy gate evaluation.",
      schema: '{ "type": "object", "properties": { "capabilityId": { "type": "string" }, "arguments": { "type": "object" } } }'
    },
    {
      name: "twin_context_hydrate",
      server: "integratewise/mcp-context-compiler",
      description: "Compile an ActiveContextBundle from operational truth, memory, and signals.",
      schema: '{ "type": "object", "properties": { "intent": { "type": "string" }, "scope": { "type": "string" } } }'
    }
  ];

  const handleRunTool = () => {
    setExecuting(true);
    setRpcResponse(null);

    setTimeout(() => {
      setExecuting(false);
      const res = {
        jsonrpc: "2.0",
        id: `rpc_${Date.now()}`,
        result: {
          status: "SUCCESS",
          executionTimeMs: 14,
          data: {
            projection: "sales",
            entitiesMatched: 5,
            items: [
              { id: "opp_991", title: "Helios Data Systems ($180k ARR)", stage: "qualified", confidence: 0.94 },
              { id: "opp_992", title: "Apex Logic ($95k ARR)", stage: "qualified", confidence: 0.89 }
            ]
          },
          governance: {
            policyEvaluated: "ALLOWED",
            auditSignature: "sig_hmac_99120af4b82"
          }
        }
      };
      setRpcResponse(JSON.stringify(res, null, 2));
      onSignalTwin(`MCP Tool [${selectedTool}] invoked via JSON-RPC 2.0 transport. 2 entities returned.`);
    }, 700);
  };

  return (
    <div className="space-y-6">
      {/* MCP Header */}
      <div className="p-6 bg-card border border-border rounded-2xl relative overflow-hidden shadow-lg">
        <div className="flex items-start gap-4">
          <div className="p-3.5 bg-emerald-500/10 text-emerald-400 rounded-2xl border border-emerald-500/20">
            <Terminal className="h-7 w-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                `mcp`
              </span>
              <span className="text-xs text-muted-foreground font-mono">
                mcp.spineworkspace.com
              </span>
              <span className="text-[10px] text-emerald-400 font-mono font-semibold px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                JSON-RPC 2.0 / SSE
              </span>
            </div>
            <h2 className="text-xl font-bold text-foreground mt-1">
              Governed MCP Server Boundary
            </h2>
            <p className="text-xs text-muted-foreground mt-1 max-w-2xl leading-relaxed">
              Exposes Model Context Protocol (MCP) tool, prompt, and resource endpoints for Claude, Gemini, and Autonomous AI Coworkers.
              All tool invocations are strictly governed and audited.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-border/80">
          <div className="p-3 bg-muted/40 rounded-xl border border-border">
            <p className="text-[10px] text-muted-foreground uppercase font-mono">MCP Protocol</p>
            <p className="text-sm font-bold font-mono text-foreground mt-0.5">v2024-11-05 Spec</p>
          </div>
          <div className="p-3 bg-muted/40 rounded-lg border border-border">
            <p className="text-[10px] text-muted-foreground uppercase font-mono">Transport Modes</p>
            <p className="text-sm font-bold font-mono text-emerald-400 mt-0.5">SSE & Stdio Pipe</p>
          </div>
          <div className="p-3 bg-muted/40 rounded-lg border border-border">
            <p className="text-[10px] text-muted-foreground uppercase font-mono">Tool Schemas</p>
            <p className="text-sm font-bold font-mono text-foreground mt-0.5">18 Active Servers</p>
          </div>
          <div className="p-3 bg-muted/40 rounded-lg border border-border">
            <p className="text-[10px] text-muted-foreground uppercase font-mono">Policy Check</p>
            <p className="text-sm font-bold font-mono text-emerald-400 mt-0.5">100% Governed Gate</p>
          </div>
        </div>
      </div>

      {/* Interactive MCP Tool Test Runner */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Tool Selector & Payload */}
        <div className="p-5 bg-card border border-border rounded-xl space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
            <span>1. Select MCP Tool Schema</span>
            <span className="text-[10px] font-mono text-emerald-400">ONLINE</span>
          </h3>

          <div className="space-y-2">
            {tools.map((tool) => (
              <button
                key={tool.name}
                onClick={() => setSelectedTool(tool.name)}
                className={`w-full p-3 rounded-lg border text-left text-xs transition-all ${
                  selectedTool === tool.name
                    ? "bg-emerald-500/10 border-emerald-500 text-foreground"
                    : "bg-muted/40 border-border text-muted-foreground hover:text-foreground"
                }`}>
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-emerald-400">{tool.name}</span>
                  <span className="text-[10px] font-mono text-muted-foreground">{tool.server}</span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-1">{tool.description}</p>
              </button>
            ))}
          </div>

          <div>
            <label className="text-xs font-medium text-foreground block mb-1.5">
              JSON-RPC Parameters (<code className="text-primary font-mono">params.arguments</code>)
            </label>
            <textarea
              value={testPayload}
              onChange={(e) => setTestPayload(e.target.value)}
              rows={4}
              className="w-full p-3 bg-background border border-border rounded-lg font-mono text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-none"
            />
          </div>

          <button
            onClick={handleRunTool}
            disabled={executing}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all">
            {executing ? (
              <>
                <RotateCcw className="h-3.5 w-3.5 animate-spin" />
                <span>Invoking MCP Endpoint...</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Execute Governed MCP Tool</span>
              </>
            )}
          </button>
        </div>

        {/* Live RPC Output */}
        <div className="p-5 bg-card border border-border rounded-xl flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
              <span>2. JSON-RPC 2.0 Response Frame</span>
              <span className="text-[10px] font-mono text-muted-foreground">SSE Protocol</span>
            </h3>

            <div className="mt-3 p-3 bg-background border border-border rounded-lg font-mono text-xs overflow-x-auto min-h-[220px] max-h-[300px]">
              {rpcResponse ? (
                <pre className="text-emerald-400 leading-relaxed">{rpcResponse}</pre>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground text-center py-16">
                  <p>Click &quot;Execute Governed MCP Tool&quot; to test JSON-RPC dispatch</p>
                </div>
              )}
            </div>
          </div>

          <div className="p-2.5 bg-muted/40 border border-border rounded-lg text-[11px] text-muted-foreground flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Audit Trail: Cryptographically verified
            </span>
            <span className="font-mono text-[10px]">tenant: customer_zero</span>
          </div>
        </div>
      </div>
    </div>
  );
}
