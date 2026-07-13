/**
 * Proactive Capabilities Sidebar
 * Surfaces relevant capabilities based on current entity and user role
 * Enables quick inline execution
 */

import React from 'react';
import type { ProactiveCapability } from '@integratewise/core/workspace-context/types';

interface ProactiveCapabilitiesSidebarProps {
  capabilities: ProactiveCapability[];
  onSelectCapability: (capability: ProactiveCapability) => void;
}

export const ProactiveCapabilitiesSidebar: React.FC<ProactiveCapabilitiesSidebarProps> = ({
  capabilities,
  onSelectCapability,
}) => {
  if (capabilities.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Suggested Actions</h2>
        <p className="text-sm text-gray-600 text-center py-8">
          No suggested capabilities for this entity
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 sticky top-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Suggested Actions</h2>
      <div className="space-y-3">
        {capabilities.map((cap) => (
          <ProactiveCapabilityCard
            key={cap.capability_id}
            capability={cap}
            onClick={() => onSelectCapability(cap)}
          />
        ))}
      </div>
    </div>
  );
};

interface ProactiveCapabilityCardProps {
  capability: ProactiveCapability;
  onClick: () => void;
}

const ProactiveCapabilityCard: React.FC<ProactiveCapabilityCardProps> = ({
  capability,
  onClick,
}) => {
  const isHighRelevance = capability.relevance_score >= 80;
  const isQuickAction = capability.quick_actions;

  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-3 rounded-lg border-2 transition-all hover:shadow-md ${
        isHighRelevance
          ? 'border-blue-200 bg-blue-50 hover:border-blue-300'
          : 'border-gray-200 bg-gray-50 hover:border-gray-300'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex-1">
          <p className="text-sm font-semibold text-gray-900">{capability.name}</p>
          <p className="text-xs text-gray-600 mt-0.5">{capability.description}</p>
        </div>
        {isQuickAction && (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 whitespace-nowrap ml-2">
            Quick
          </span>
        )}
      </div>

      {/* Relevance Reason */}
      <div className="mb-3 flex items-center gap-2">
        <div className="flex-1">
          <p className="text-xs text-gray-600">
            <span className="font-medium">{capability.relevance_reason}</span>
          </p>
        </div>
      </div>

      {/* Relevance Score */}
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="w-full bg-gray-200 rounded-full h-1.5">
            <div
              className={`h-1.5 rounded-full transition-all ${
                capability.relevance_score >= 80
                  ? 'bg-green-600'
                  : capability.relevance_score >= 60
                    ? 'bg-blue-600'
                    : 'bg-gray-600'
              }`}
              style={{ width: `${capability.relevance_score}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-600 mt-1">
            {capability.relevance_score}% relevant
          </p>
        </div>
      </div>

      {/* Execution Time (if estimate available) */}
      {capability.execution_time_estimate && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <p className="text-xs text-gray-600">
            Execution time: ~{Math.round(capability.execution_time_estimate / 1000)}s
          </p>
        </div>
      )}

      {/* Approval Badge */}
      {capability.requires_approval && (
        <div className="mt-2">
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
            Requires Approval
          </span>
        </div>
      )}

      {/* Call to Action */}
      <div className="mt-3 pt-3 border-t border-gray-200">
        <p className="text-xs font-medium text-blue-600">Click to execute →</p>
      </div>
    </button>
  );
};
