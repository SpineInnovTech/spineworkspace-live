/**
 * Inline Capability Executor
 * Compact UI for executing capabilities without leaving the current view
 * Handles real-time vs. deferred sync modes
 */

import React, { useState } from "react";
import type {
  ProactiveCapability,
  InlineCapabilityRequest,
  InlineCapabilityResult,
} from "@integratewise/core/workspace-context/types";

interface InlineCapabilityExecutorProps {
  capability: ProactiveCapability;
  entityId: string;
  entityType: string;
  onExecuted?: (result: InlineCapabilityResult) => void;
  onClose: () => void;
}

export const InlineCapabilityExecutor: React.FC<InlineCapabilityExecutorProps> = ({
  capability,
  entityId,
  entityType,
  onExecuted,
  onClose,
}) => {
  const [syncMode, setSyncMode] = useState<"real-time" | "deferred">("real-time");
  const [isExecuting, setIsExecuting] = useState(false);
  const [result, setResult] = useState<InlineCapabilityResult | null>(null);
  const [formInputs, setFormInputs] = useState<Record<string, any>>(
    capability.suggested_inputs || {}
  );

  /**
   * Execute the capability
   */
  const handleExecute = async () => {
    try {
      setIsExecuting(true);

      const request: InlineCapabilityRequest = {
        capability_id: capability.capability_id,
        entity_id: entityId,
        entity_type: entityType,
        inputs: formInputs,
        sync_mode: syncMode,
      };

      // In production, call /capabilities/execute
      const mockResult: InlineCapabilityResult = {
        success: true,
        result: {
          message: `Successfully executed ${capability.name}`,
          timestamp: new Date().toISOString(),
        },
        sync_status: syncMode === "real-time" ? "synced" : "pending_approval",
        sync_details: {
          tool: "salesforce",
          synced_at: syncMode === "real-time" ? new Date().toISOString() : undefined,
          approval_required_by:
            syncMode === "deferred"
              ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
              : undefined,
        },
      };

      setResult(mockResult);
      onExecuted?.(mockResult);

      // Auto-close after 2 seconds on success
      setTimeout(() => {
        if (mockResult.success) {
          onClose();
        }
      }, 2000);
    } catch (error) {
      setResult({
        success: false,
        error: error instanceof Error ? error.message : "Execution failed",
        sync_status: "synced",
      });
      console.error("[v0] Capability execution error:", error);
    } finally {
      setIsExecuting(false);
    }
  };

  /**
   * Handle input change
   */
  const handleInputChange = (key: string, value: any) => {
    setFormInputs((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">{capability.name}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-4">
          {result ? (
            // Result State
            <div className={`rounded-lg p-4 ${result.success ? "bg-green-50" : "bg-red-50"}`}>
              {result.success ? (
                <>
                  <div className="flex items-center gap-3 mb-3">
                    <svg
                      className="w-6 h-6 text-green-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <p className="font-semibold text-green-900">Success!</p>
                  </div>
                  <p className="text-sm text-green-800 mb-4">
                    {result.result?.message || `${capability.name} executed successfully.`}
                  </p>

                  {/* Sync Status */}
                  <div className="bg-white rounded p-3 text-sm">
                    <p className="font-medium text-gray-900 mb-2">Sync Status</p>
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          result.sync_status === "synced" ? "bg-green-600" : "bg-yellow-600"
                        }`}
                      ></div>
                      <span className="text-gray-700 capitalize">
                        {result.sync_status === "synced"
                          ? "Real-time synced to Salesforce"
                          : "Pending approval"}
                      </span>
                    </div>
                    {result.sync_details?.synced_at && (
                      <p className="text-xs text-gray-600 mt-2">
                        Synced at {new Date(result.sync_details.synced_at).toLocaleTimeString()}
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3 mb-3">
                    <svg
                      className="w-6 h-6 text-red-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4m0 4v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <p className="font-semibold text-red-900">Error</p>
                  </div>
                  <p className="text-sm text-red-800">{result.error}</p>
                </>
              )}
            </div>
          ) : (
            <>
              {/* Description */}
              <p className="text-sm text-gray-600 mb-6">{capability.description}</p>

              {/* Form Inputs */}
              {Object.keys(capability.suggested_inputs || {}).length > 0 && (
                <div className="mb-6 space-y-4">
                  <p className="text-sm font-medium text-gray-900">Configuration</p>
                  {Object.entries(capability.suggested_inputs || {}).map(([key, value]) => (
                    <div key={key}>
                      <label className="block text-xs font-medium text-gray-700 mb-1 capitalize">
                        {key.replace(/_/g, " ")}
                      </label>
                      <input
                        type="text"
                        value={formInputs[key] || ""}
                        onChange={(e) => handleInputChange(key, e.target.value)}
                        placeholder={String(value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Sync Mode Selection */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-900 mb-3">Sync Mode</p>
                <div className="space-y-2">
                  <label className="flex items-center p-2 border-2 border-blue-200 bg-blue-50 rounded cursor-pointer">
                    <input
                      type="radio"
                      name="syncMode"
                      value="real-time"
                      checked={syncMode === "real-time"}
                      onChange={(e) => setSyncMode(e.target.value as "real-time" | "deferred")}
                      className="w-4 h-4 text-blue-600"
                    />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">Real-time Sync</p>
                      <p className="text-xs text-gray-600">Write immediately to Salesforce</p>
                    </div>
                  </label>
                  <label className="flex items-center p-2 border-2 border-gray-200 rounded cursor-pointer hover:border-gray-300">
                    <input
                      type="radio"
                      name="syncMode"
                      value="deferred"
                      checked={syncMode === "deferred"}
                      onChange={(e) => setSyncMode(e.target.value as "real-time" | "deferred")}
                      className="w-4 h-4 text-blue-600"
                    />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">Deferred Sync</p>
                      <p className="text-xs text-gray-600">Queue for approval (24h window)</p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Execution Time Info */}
              {capability.execution_time_estimate && (
                <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-xs text-blue-800">
                    <span className="font-medium">Estimated execution time:</span> ~
                    {Math.round(capability.execution_time_estimate / 1000)}s
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer / Actions */}
        {!result && (
          <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 font-medium text-sm"
            >
              Cancel
            </button>
            <button
              onClick={handleExecute}
              disabled={isExecuting}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium text-sm flex items-center justify-center gap-2"
            >
              {isExecuting ? (
                <>
                  <svg
                    className="w-4 h-4 animate-spin"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v4m6.36 1.64l-2.83-2.83m3.54 9.19l2.83-2.83M7.64 6.36L4.81 3.53m9.19 3.54l-2.83-2.83M4 12v4m1.64 6.36l2.83-2.83m-3.54-9.19L3.53 4.81"
                    />
                  </svg>
                  Executing...
                </>
              ) : (
                `Execute ${capability.name}`
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
