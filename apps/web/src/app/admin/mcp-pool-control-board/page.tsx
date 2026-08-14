/**
 * MCP Pool Control Board
 *
 * Operational Spine Capability Fabric control plane for managing:
 * - ADK capability registry and resolver
 * - Tenant/workspace authority
 * - Connector + app eligibility
 * - Governance and approval policy
 * - Runtime and version selection
 * - Agent registry
 * - Audit/correlation envelope
 */

"use client";

import { useState, useEffect } from "react";

interface Capability {
  id: string;
  name: string;
  version: string;
  description: string;
  status: "active" | "deprecated" | "experimental";
  runtime: string;
  availability: "public" | "internal" | "tenant-limited";
  tier: "free" | "pro" | "enterprise";
  governance: "auto-approve" | "approval-required" | "restricted";
}

interface RuntimeAdapter {
  kind: string;
  service: string;
  health: "healthy" | "degraded" | "down";
  lastHeartbeat: string;
  invocationCount: number;
  errorRate: number;
  avgLatency: number;
}

interface TenantConfig {
  tenantId: string;
  name: string;
  plan: string;
  capabilities: string[];
  connectors: string[];
  governancePolicy: string;
  status: "active" | "suspended" | "pending";
}

export default function MCPPoolControlBoard() {
  const [controlPlaneReady, setControlPlaneReady] = useState(false);
  const [capabilities, setCapabilities] = useState<Capability[]>([]);
  const [runtimeAdapters, setRuntimeAdapters] = useState<RuntimeAdapter[]>([]);
  const [tenantConfigs, setTenantConfigs] = useState<TenantConfig[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setControlPlaneReady(true);
      setCapabilities([
        {
          id: "provider.list",
          name: "Provider List",
          version: "1.0.0",
          description: "List all registered provider backends",
          status: "active",
          runtime: "provider-management-mcp",
          availability: "internal",
          tier: "enterprise",
          governance: "approval-required",
        },
        {
          id: "connectors.install",
          name: "Connector Install",
          version: "1.0.0",
          description: "Install a new connector",
          status: "active",
          runtime: "integration-management-mcp",
          availability: "public",
          tier: "pro",
          governance: "auto-approve",
        },
        {
          id: "tasks.create",
          name: "Task Create",
          version: "1.0.0",
          description: "Create a new scheduled task",
          status: "active",
          runtime: "task-management",
          availability: "public",
          tier: "free",
          governance: "auto-approve",
        },
      ]);

      setRuntimeAdapters([
        {
          kind: "mcp_invoke",
          service: "integration-management-mcp",
          health: "healthy",
          lastHeartbeat: new Date().toISOString(),
          invocationCount: 15234,
          errorRate: 0.02,
          avgLatency: 45,
        },
        {
          kind: "mcp_invoke",
          service: "provider-management-mcp",
          health: "healthy",
          lastHeartbeat: new Date().toISOString(),
          invocationCount: 8567,
          errorRate: 0.01,
          avgLatency: 32,
        },
        {
          kind: "spine_read",
          service: "spine",
          health: "healthy",
          lastHeartbeat: new Date().toISOString(),
          invocationCount: 45678,
          errorRate: 0.005,
          avgLatency: 23,
        },
      ]);

      setTenantConfigs([
        {
          tenantId: "iw-customer-zero",
          name: "Customer Zero",
          plan: "enterprise",
          capabilities: ["provider.list", "connectors.install", "tasks.create"],
          connectors: ["github", "slack", "jira"],
          governancePolicy: "internal-full-access",
          status: "active",
        },
      ]);

      setLoading(false);
    }, 1000);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg">Loading MCP Pool Control Board...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">MCP Pool Control Board</h1>
          <p className="text-muted-foreground">Operational Spine Capability Fabric Control Plane</p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-sm ${controlPlaneReady ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
        >
          {controlPlaneReady ? "Control Plane Ready" : "Control Plane Down"}
        </span>
      </div>

      <div className="border rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Control Plane Readiness</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            "Operational Spine",
            "ADK Registry",
            "Governance Policy",
            "Integration Manager",
            "Provider Manager",
            "Knowledge/Continuity",
            "Pipeline Reconciliation",
            "Audit Sink",
          ].map((component) => (
            <div key={component} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{component}</span>
                <span className="text-xs text-green-600">Ready</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: "100%" }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">ADK Capability Registry</h2>
          <div className="space-y-3">
            {capabilities.map((cap) => (
              <div key={cap.id} className="border rounded p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium">{cap.name}</h3>
                  <span
                    className={`text-xs px-2 py-1 rounded ${cap.status === "active" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}
                  >
                    {cap.status}
                  </span>
                </div>
                <div className="text-sm text-muted-foreground mb-2">{cap.description}</div>
                <div className="flex gap-2 text-xs">
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded">{cap.version}</span>
                  <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded">
                    {cap.runtime}
                  </span>
                  <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded">
                    {cap.tier}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Runtime Adapter Registry</h2>
          <div className="space-y-3">
            {runtimeAdapters.map((adapter) => (
              <div key={`${adapter.kind}-${adapter.service}`} className="border rounded p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium">{adapter.service}</h3>
                  <span
                    className={`text-xs px-2 py-1 rounded ${adapter.health === "healthy" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
                  >
                    {adapter.health}
                  </span>
                </div>
                <div className="text-sm text-muted-foreground mb-2">Kind: {adapter.kind}</div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="font-medium">Invocations:</span>{" "}
                    {adapter.invocationCount.toLocaleString()}
                  </div>
                  <div>
                    <span className="font-medium">Error Rate:</span>{" "}
                    {(adapter.errorRate * 100).toFixed(1)}%
                  </div>
                  <div>
                    <span className="font-medium">Latency:</span> {adapter.avgLatency}ms
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="border rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Tenant/Workspace Authority</h2>
        <div className="space-y-3">
          {tenantConfigs.map((tenant) => (
            <div key={tenant.tenantId} className="border rounded p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-medium">{tenant.name}</h3>
                <span
                  className={`text-xs px-2 py-1 rounded ${tenant.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
                >
                  {tenant.status}
                </span>
              </div>
              <div className="text-sm text-muted-foreground mb-2">
                {tenant.tenantId} • {tenant.plan} Plan
              </div>
              <div className="flex gap-2 text-xs">
                <div className="px-2 py-1 bg-blue-100 text-blue-800 rounded">
                  Governance: {tenant.governancePolicy}
                </div>
                <div className="px-2 py-1 bg-purple-100 text-purple-800 rounded">
                  Connectors: {tenant.connectors.join(", ")}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Architecture Overview</h2>
        <div className="space-y-4">
          <div className="flex items-center gap-4 p-4 border rounded-lg">
            <div className="text-2xl">🌐</div>
            <div className="flex-1">
              <h3 className="font-medium">Public MCP Tools (19)</h3>
              <p className="text-sm text-muted-foreground">
                Semantic contract via IW-Spine-Network MCP
              </p>
            </div>
            <span className="text-xs text-green-600">Active</span>
          </div>
          <div className="flex items-center gap-4 p-4 border rounded-lg">
            <div className="text-2xl">⚡</div>
            <div className="flex-1">
              <h3 className="font-medium">ADK Capability Registry</h3>
              <p className="text-sm text-muted-foreground">
                Stable capability contracts and runtime targets
              </p>
            </div>
            <span className="text-xs text-blue-600">Embedded</span>
          </div>
          <div className="flex items-center gap-4 p-4 border rounded-lg">
            <div className="text-2xl">🗄️</div>
            <div className="flex-1">
              <h3 className="font-medium">Operational Spine Fabric</h3>
              <p className="text-sm text-muted-foreground">Canonical entity access and state</p>
            </div>
            <span className="text-xs text-green-600">Connected</span>
          </div>
          <div className="flex items-center gap-4 p-4 border rounded-lg">
            <div className="text-2xl">🛡️</div>
            <div className="flex-1">
              <h3 className="font-medium">Governance & Policy</h3>
              <p className="text-sm text-muted-foreground">
                Tenant authority and approval policies
              </p>
            </div>
            <span className="text-xs text-green-600">Enforced</span>
          </div>
        </div>
      </div>
    </div>
  );
}
