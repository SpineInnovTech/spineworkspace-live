"use client";

import React, { useState } from "react";
import type { Capability } from "@integratewise/core/web-compat";
import { CapabilityShell } from "./capability-shell";

interface CapabilityDashboardProps {
  capabilities: Capability[];
  userRole: string;
  organizationId: string;
}

export function CapabilityDashboard({
  capabilities,
  userRole,
  organizationId,
}: CapabilityDashboardProps) {
  const [selectedCapability, setSelectedCapability] = useState<Capability | null>(null);
  const [executionHistory, setExecutionHistory] = useState<
    Array<{
      id: string;
      capabilityId: string;
      timestamp: Date;
      success: boolean;
      duration: number;
    }>
  >([]);
  const [filter, setFilter] = useState<string>("all");

  // Filter capabilities by role
  const availableCapabilities = capabilities.filter((c) => {
    if (filter === "all") return true;
    return c.domain === filter;
  });

  // Get unique domains
  const domains = Array.from(new Set(capabilities.map((c) => c.domain)));

  const handleCapabilityExecute = (capabilityId: string) => {
    setExecutionHistory([
      ...executionHistory,
      {
        id: `exec-${Date.now()}`,
        capabilityId,
        timestamp: new Date(),
        success: true,
        duration: 1200,
      },
    ]);
    setSelectedCapability(null);
  };

  return (
    <div className="capability-dashboard">
      {/* If capability selected, show shell */}
      {selectedCapability ? (
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => setSelectedCapability(null)}
            className="mb-4 text-blue-600 hover:text-blue-700 font-medium"
          >
            ← Back to Dashboard
          </button>
          <CapabilityShell
            capability={selectedCapability}
            context={{
              userRole,
              organizationId,
              input: {},
            }}
            onExecute={() => handleCapabilityExecute(selectedCapability.id)}
            onCancel={() => setSelectedCapability(null)}
            showMetrics
          />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Capabilities</h1>
            <p className="text-gray-600 mt-2">
              Execute organizational capabilities with AI assistance and human oversight.
            </p>
          </div>

          {/* Filters */}
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setFilter("all")}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filter === "all"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-900 hover:bg-gray-300"
              }`}
            >
              All ({capabilities.length})
            </button>
            {domains.map((domain) => {
              const count = capabilities.filter((c) => c.domain === domain).length;
              return (
                <button
                  key={domain}
                  onClick={() => setFilter(domain)}
                  className={`px-4 py-2 rounded-lg font-medium transition ${
                    filter === domain
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 text-gray-900 hover:bg-gray-300"
                  }`}
                >
                  {domain.charAt(0).toUpperCase() + domain.slice(1)} ({count})
                </button>
              );
            })}
          </div>

          {/* Capabilities Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableCapabilities.map((capability) => (
              <div
                key={capability.id}
                className="p-4 bg-white border border-gray-200 rounded-lg hover:shadow-lg transition cursor-pointer"
                onClick={() => setSelectedCapability(capability)}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-gray-900">{capability.name}</h3>
                  <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                    {capability.domain}
                  </span>
                </div>

                <p className="text-gray-600 text-sm mb-3">{capability.description}</p>

                <div className="flex gap-2 mb-3">
                  {capability.requiresApproval && (
                    <span className="inline-block px-2 py-1 bg-amber-100 text-amber-800 rounded text-xs">
                      Approval Required
                    </span>
                  )}
                  {capability.aiSteps && capability.aiSteps.length > 0 && (
                    <span className="inline-block px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">
                      AI-Powered
                    </span>
                  )}
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedCapability(capability);
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-3 rounded transition text-sm"
                >
                  Execute
                </button>
              </div>
            ))}
          </div>

          {availableCapabilities.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-600">No capabilities available for this filter.</p>
            </div>
          )}

          {/* Execution History */}
          {executionHistory.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Execution History</h2>
              <div className="space-y-2">
                {executionHistory
                  .slice(-5)
                  .reverse()
                  .map((execution) => {
                    const cap = capabilities.find((c) => c.id === execution.capabilityId);
                    return (
                      <div
                        key={execution.id}
                        className="flex justify-between items-center p-3 bg-gray-50 rounded"
                      >
                        <div>
                          <p className="font-medium text-gray-900">{cap?.name}</p>
                          <p className="text-sm text-gray-600">
                            {execution.timestamp.toLocaleTimeString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          {execution.success ? (
                            <span className="inline-block px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">
                              Success
                            </span>
                          ) : (
                            <span className="inline-block px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-medium">
                              Failed
                            </span>
                          )}
                          <span className="text-sm text-gray-600">{execution.duration}ms</span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white border border-gray-200 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{capabilities.length}</div>
              <div className="text-sm text-gray-600">Available Capabilities</div>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{executionHistory.length}</div>
              <div className="text-sm text-gray-600">Total Executions</div>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">
                {executionHistory.filter((e) => e.success).length}
              </div>
              <div className="text-sm text-gray-600">Successful</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
