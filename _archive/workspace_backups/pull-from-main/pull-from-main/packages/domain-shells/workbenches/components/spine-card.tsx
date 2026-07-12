'use client';

import React from 'react';
import { TrendingUp, TrendingDown, AlertCircle, Zap } from 'lucide-react';
import type { ComputedMetric } from '../foundation/metric-engine';

interface SpineCardProps {
  metric: ComputedMetric;
  onClick?: () => void;
  showTrend?: boolean;
  className?: string;
}

export function SpineCard({
  metric,
  onClick,
  showTrend = true,
  className = '',
}: SpineCardProps) {
  const statusColors = {
    good: 'border-emerald-200 bg-emerald-50 dark:bg-emerald-950 dark:border-emerald-800',
    warning: 'border-amber-200 bg-amber-50 dark:bg-amber-950 dark:border-amber-800',
    critical: 'border-red-200 bg-red-50 dark:bg-red-950 dark:border-red-800',
    unknown: 'border-slate-200 bg-slate-50 dark:bg-slate-900 dark:border-slate-800',
    insufficient_data: 'border-gray-200 bg-gray-50 dark:bg-gray-900 dark:border-gray-800',
  };

  const statusIndicators = {
    good: 'bg-emerald-500',
    warning: 'bg-amber-500',
    critical: 'bg-red-500',
    unknown: 'bg-slate-500',
    insufficient_data: 'bg-gray-400',
  };

  const textColors = {
    good: 'text-emerald-900 dark:text-emerald-100',
    warning: 'text-amber-900 dark:text-amber-100',
    critical: 'text-red-900 dark:text-red-100',
    unknown: 'text-slate-900 dark:text-slate-100',
    insufficient_data: 'text-gray-700 dark:text-gray-300',
  };

  return (
    <div
      onClick={onClick}
      className={`
        border rounded-lg p-4 cursor-pointer transition-all duration-200
        hover:shadow-md hover:scale-105 
        ${statusColors[metric.status]}
        ${className}
      `}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100">
            {metric.metric_name}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            {metric.metric_id}
          </p>
        </div>
        <div className={`w-2 h-2 rounded-full ${statusIndicators[metric.status]}`} />
      </div>

      {/* Value Display */}
      <div className="mb-3">
        {metric.status === 'insufficient_data' ? (
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-gray-500" />
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Connect {metric.missing_fields.length} data source
              {metric.missing_fields.length > 1 ? 's' : ''} to unlock
            </p>
          </div>
        ) : (
          <div className="flex items-baseline gap-2">
            <span className={`text-2xl font-bold ${textColors[metric.status]}`}>
              {typeof metric.value === 'number'
                ? metric.unit === 'currency'
                  ? `$${(metric.value / 1000).toFixed(1)}k`
                  : metric.unit === 'percentage'
                    ? `${metric.value.toFixed(1)}%`
                    : Math.round(metric.value)
                : metric.value}
            </span>
            <span className="text-xs text-slate-600 dark:text-slate-400">
              {metric.unit}
            </span>
          </div>
        )}
      </div>

      {/* Trend Indicator */}
      {showTrend && metric.status !== 'insufficient_data' && (
        <div className="flex items-center gap-1 text-xs">
          {metric.trend.direction === 'up' && (
            <TrendingUp className="w-3 h-3 text-emerald-600" />
          )}
          {metric.trend.direction === 'down' && (
            <TrendingDown className="w-3 h-3 text-red-600" />
          )}
          <span
            className={
              metric.trend.direction === 'up'
                ? 'text-emerald-700 dark:text-emerald-300'
                : metric.trend.direction === 'down'
                  ? 'text-red-700 dark:text-red-300'
                  : 'text-slate-600 dark:text-slate-400'
            }
          >
            {metric.trend.direction === 'flat'
              ? 'No change'
              : `${metric.trend.direction === 'up' ? '↑' : '↓'} ${metric.trend.percentage}% (${metric.trend.period})`}
          </span>
        </div>
      )}

      {/* Confidence Score */}
      {metric.confidence_score < 1 && (
        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-400">Data completeness</span>
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {Math.round(metric.confidence_score * 100)}%
            </span>
          </div>
          <div className="w-full h-1 bg-slate-300 dark:bg-slate-700 rounded-full mt-1 overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full"
              style={{ width: `${metric.confidence_score * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Recommendation */}
      {metric.recommendation && (
        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700 flex gap-2">
          <Zap className="w-3 h-3 text-blue-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {metric.recommendation}
          </p>
        </div>
      )}
    </div>
  );
}
