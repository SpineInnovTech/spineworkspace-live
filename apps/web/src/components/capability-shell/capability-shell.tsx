"use client";

import React, { useState, useEffect } from "react";
import type { Capability, ExecutionContext, ExecutionResult } from "@integratewise/core/web-compat";
import { useSchemaGovernance } from "@/hooks/use-schema-governance";

interface CapabilityShellProps {
  capability: Capability;
  context: ExecutionContext;
  onExecute?: (result: ExecutionResult) => void;
  onCancel?: () => void;
  showMetrics?: boolean;
}

export function CapabilityShell({
  capability,
  context,
  onExecute,
  onCancel,
  showMetrics = false,
}: CapabilityShellProps) {
  // Adaptive Workbench: Check governance & Twin activation
  const { shouldActivateTwin, activationMessage, requiresApprovalCategories, isConservativeIndustry } = 
    useSchemaGovernance(context.memoryCount ?? 0, context.signalCount ?? 0);
  
  const [state, setState] = useState<
    "ready" | "processing" | "review" | "executing" | "complete" | "error"
  >("ready");
  const [aiRecommendation, setAiRecommendation] = useState<string>("");
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [error, setError] = useState<string>("");
  const [userInput, setUserInput] = useState<Record<string, unknown>>({});

  /**
   * Initiates capability execution
   */
  const handleExecute = async () => {
    setState("processing");
    setError("");

    try {
      // Simulate AI processing
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Generate mock AI recommendation
      const recommendation = generateRecommendation(capability, context);
      setAiRecommendation(recommendation);
      setState("review");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Execution failed");
      setState("error");
    }
  };

  /**
   * User approves AI recommendation
   */
  const handleApprove = async () => {
    setState("executing");

    try {
      // Simulate capability execution
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const executionResult: ExecutionResult = {
        success: true,
        capabilityId: capability.id,
        output: {
          status: "completed",
          timestamp: new Date(),
          recommendation: aiRecommendation,
        },
      };

      setResult(executionResult);
      setState("complete");
      onExecute?.(executionResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Execution failed");
      setState("error");
    }
  };

  /**
   * User rejects AI recommendation
   */
  const handleReject = () => {
    setState("ready");
    setAiRecommendation("");
  };

  return (
    <div className="capability-shell bg-white rounded-lg shadow-lg p-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">{capability.name}</h2>
        <p className="text-gray-600 mt-1">{capability.description}</p>
        <div className="mt-3 flex gap-2">
          <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            {capability.domain}
          </span>
          <span
            className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
              capability.requiresApproval
                ? "bg-amber-100 text-amber-800"
                : "bg-green-100 text-green-800"
            }`}
          >
            {capability.requiresApproval ? "Requires Approval" : "Auto-Execute Available"}
          </span>
        </div>
      </div>

      {/* Context Display */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-semibold text-gray-900 mb-3">Execution Context</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">User Role:</span>
            <span className="ml-2 font-medium">{context.userRole}</span>
          </div>
          <div>
            <span className="text-gray-600">Organization:</span>
            <span className="ml-2 font-medium">{context.organizationId}</span>
          </div>
        </div>
      </div>

      {/* State: Ready */}
      {state === "ready" && (
        <div className="space-y-4">
          {/* Twin Activation Gate */}
          {!shouldActivateTwin && activationMessage && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
              <div className="animate-pulse">
                <div className="w-2 h-2 bg-amber-600 rounded-full"></div>
              </div>
              <div>
                <h3 className="font-semibold text-amber-900">Twin Activating</h3>
                <p className="text-amber-800 text-sm mt-1">{activationMessage}</p>
              </div>
            </div>
          )}
          
          <button
            onClick={handleExecute}
            disabled={!shouldActivateTwin}
            className={`w-full font-medium py-2 px-4 rounded-lg transition ${
              shouldActivateTwin
                ? "bg-blue-600 hover:bg-blue-700 text-white"
                : "bg-gray-200 text-gray-500 cursor-not-allowed"
            }`}
          >
            {shouldActivateTwin ? "Execute Capability" : "Twin Activating..."}
          </button>
          {onCancel && (
            <button
              onClick={onCancel}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-900 font-medium py-2 px-4 rounded-lg transition"
            >
              Cancel
            </button>
          )}
        </div>
      )}

      {/* State: Processing */}
      {state === "processing" && (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Processing with AI...</span>
        </div>
      )}

      {/* State: Review */}
      {state === "review" && (
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">AI Recommendation</h3>
            <p className="text-gray-700">{aiRecommendation}</p>
          </div>

          {/* Governance Restrictions Notice */}
          {isConservativeIndustry && requiresApprovalCategories.length > 0 && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <h3 className="font-semibold text-red-900 mb-2">Governance Requirements</h3>
              <p className="text-red-800 text-sm">
                This action requires approval in your industry. Categories requiring approval:
              </p>
              <ul className="mt-2 list-disc list-inside text-sm text-red-800">
                {requiresApprovalCategories.slice(0, 3).map((cat) => (
                  <li key={cat}>{cat}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleApprove}
              className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition"
            >
              Approve & Execute
            </button>
            <button
              onClick={handleReject}
              className="bg-gray-200 hover:bg-gray-300 text-gray-900 font-medium py-2 px-4 rounded-lg transition"
            >
              Reject
            </button>
          </div>
        </div>
      )}

      {/* State: Executing */}
      {state === "executing" && (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          <span className="ml-3 text-gray-600">Executing capability...</span>
        </div>
      )}

      {/* State: Complete */}
      {state === "complete" && result && (
        <div className="space-y-4">
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <h3 className="font-semibold text-green-900">Execution Complete</h3>
            <p className="text-green-800 mt-2">
              Capability executed successfully. View results below.
            </p>
          </div>

          {showMetrics && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-2">Execution Metrics</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Status:</span>
                  <span className="ml-2 font-medium text-green-600">Success</span>
                </div>
                <div>
                  <span className="text-gray-600">Duration:</span>
                  <span className="ml-2 font-medium">1.2s</span>
                </div>
              </div>
            </div>
          )}

          {onCancel && (
            <button
              onClick={onCancel}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition"
            >
              Close
            </button>
          )}
        </div>
      )}

      {/* State: Error */}
      {state === "error" && (
        <div className="space-y-4">
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <h3 className="font-semibold text-red-900">Execution Error</h3>
            <p className="text-red-800 mt-2">{error}</p>
          </div>

          <button
            onClick={() => setState("ready")}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Generates mock AI recommendation based on capability context
 */
function generateRecommendation(capability: Capability, context: ExecutionContext): string {
  const recommendations: Record<string, string> = {
    "sell-deal": `Based on account history and current signals, I recommend moving forward with this deal. Timeline: 2-3 weeks. Next step: Schedule discovery call.`,
    "monitor-health": `Account health score is trending upward. Engagement is strong. Risk indicators are green. Consider upsell opportunity.`,
    "collect-payment": `Payment terms are standard. Customer creditworthiness is excellent. Recommend processing immediately.`,
  };

  return recommendations[capability.id] || `Capability ready for execution. Proceed with caution.`;
}
