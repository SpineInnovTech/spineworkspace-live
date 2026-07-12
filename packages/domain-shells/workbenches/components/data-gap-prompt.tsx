'use client';

import React from 'react';
import { AlertCircle, Zap, ArrowRight } from 'lucide-react';
import type { DataQityStatus } from '../foundation/metric-engine';

interface DataGapPromptProps {
  status: DataQityStatus;
  onConnectClick?: () => void;
  compact?: boolean;
}

export function DataGapPrompt({
  status,
  onConnectClick,
  compact = false,
}: DataGapPromptProps) {
  if (status.overall_score >= 80 && status.actionable_gaps.length === 0) {
    return null; // Data is good, no prompt needed
  }

  const criticalGaps = status.actionable_gaps.filter(g => g.impact === 'high');

  if (compact) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950 dark:border-amber-800 p-3">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-amber-900 dark:text-amber-100">
              {status.missing_critical_fields.length} data source
              {status.missing_critical_fields.length > 1 ? 's' : ''} needed
            </p>
            <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
              {status.actionable_gaps.map(g => g.connector_needed).join(', ')}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800 p-4">
      <div className="flex items-start gap-3 mb-4">
        <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
        <div className="flex-1">
          <h3 className="font-semibold text-blue-900 dark:text-blue-100">
            Unlock deeper insights for {status.domain}
          </h3>
          <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
            {status.missing_critical_fields.length} data source
            {status.missing_critical_fields.length > 1 ? 's' : ''} missing
          </p>
        </div>
      </div>

      {/* Gap list */}
      {criticalGaps.length > 0 && (
        <div className="mb-4 space-y-2">
          {criticalGaps.slice(0, 3).map((gap, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2 p-2 rounded bg-blue-100/50 dark:bg-blue-900/30"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 flex-shrink-0 mt-1.5" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-blue-900 dark:text-blue-100">
                  {gap.field_name}
                </p>
                <p className="text-xs text-blue-700 dark:text-blue-300 mt-0.5">
                  Add {gap.connector_needed} to unlock{' '}
                  {gap.metric_unlocks.length} metric{gap.metric_unlocks.length > 1 ? 's' : ''}
                </p>
              </div>
            </div>
          ))}

          {criticalGaps.length > 3 && (
            <p className="text-xs text-blue-600 dark:text-blue-400 px-2">
              +{criticalGaps.length - 3} more...
            </p>
          )}
        </div>
      )}

      {/* Current state */}
      <div className="mb-4 p-3 rounded bg-blue-100/30 dark:bg-blue-900/20 border border-blue-200/50 dark:border-blue-800/50">
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <p className="text-blue-700 dark:text-blue-300 font-medium">Data quality</p>
            <p className="text-blue-900 dark:text-blue-100 mt-1 text-lg font-bold">
              {status.overall_score}%
            </p>
          </div>
          <div>
            <p className="text-blue-700 dark:text-blue-300 font-medium">Connected</p>
            <p className="text-blue-900 dark:text-blue-100 mt-1 text-lg font-bold">
              {status.connected_tools.length}
            </p>
          </div>
        </div>

        {status.connected_tools.length > 0 && (
          <div className="mt-3 pt-3 border-t border-blue-200/50 dark:border-blue-800/50">
            <p className="text-xs text-blue-700 dark:text-blue-300 font-medium mb-1">
              Currently connected:
            </p>
            <div className="flex flex-wrap gap-1">
              {status.connected_tools.map((tool, idx) => (
                <span
                  key={idx}
                  className="inline-block px-2 py-1 rounded text-xs bg-blue-200 dark:bg-blue-800 text-blue-900 dark:text-blue-100"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* CTA */}
      <button
        onClick={onConnectClick}
        className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-medium text-sm transition-colors"
      >
        <span>Connect data sources</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}
