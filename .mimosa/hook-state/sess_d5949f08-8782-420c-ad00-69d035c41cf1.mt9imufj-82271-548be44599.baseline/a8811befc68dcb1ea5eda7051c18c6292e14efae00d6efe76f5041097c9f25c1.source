"use client";

import React, { useState, useMemo } from "react";
import {
  TrendingUp,
  Search,
  Download,
  Filter,
  AlertCircle,
  RefreshCw,
  ChevronRight,
  Clock,
  Target,
  Zap,
} from "lucide-react";
import { SpineCard } from "./components/spine-card";
import { DataGapPrompt } from "./components/data-gap-prompt";
import { CrossDomainContext } from "./components/cross-domain-context";
import { OrganizationalContextEngine } from "./foundation/org-context";
import type { ComputedMetric, DataQityStatus } from "./foundation/metric-engine";
import type { SpineRow } from "./foundation/spine-types";

interface SalesRevOpsWorkbenchProps {
  metrics: ComputedMetric[];
  dataQuality: DataQityStatus;
  onRefresh?: () => void;
  onConnectTools?: () => void;
  isLoading?: boolean;

  // Cross-domain context for real-world workflows
  crossDomainContext?: {
    secondary_context?: Record<string, SpineRow[]>;
    cross_domain_actions?: string[];
  };
  onCrossDomainNavigate?: (action: string) => void;
}

export function SalesRevOpsWorkbench({
  metrics,
  dataQuality,
  onRefresh,
  onConnectTools,
  isLoading = false,
  crossDomainContext,
  onCrossDomainNavigate,
}: SalesRevOpsWorkbenchProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | "deals" | "pipeline" | "forecast"
  >("all");

  // Group metrics by category
  const groupedMetrics = useMemo(() => {
    const groups: Record<string, ComputedMetric[]> = {
      deals: [],
      pipeline: [],
      forecast: [],
      health: [],
    };

    metrics.forEach((m) => {
      if (m.metric_id.includes("deal")) groups.deals.push(m);
      else if (m.metric_id.includes("pipeline")) groups.pipeline.push(m);
      else if (m.metric_id.includes("forecast")) groups.forecast.push(m);
      else groups.health.push(m);
    });

    return groups;
  }, [metrics]);

  const filteredMetrics = useMemo(() => {
    let filtered = metrics;

    if (selectedCategory !== "all") {
      filtered = groupedMetrics[selectedCategory] || [];
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (m) =>
          m.metric_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          m.metric_id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return filtered;
  }, [metrics, groupedMetrics, selectedCategory, searchTerm]);

  // Calculate summary metrics
  const summary = useMemo(() => {
    const deals = groupedMetrics.deals || [];
    const critical = deals.filter((m) => m.status === "critical").length;
    const warning = deals.filter((m) => m.status === "warning").length;

    return {
      totalMetrics: metrics.length,
      criticalCount: critical,
      warningCount: warning,
      healthScore: Math.max(0, 100 - critical * 20 - warning * 5),
    };
  }, [groupedMetrics, metrics.length]);

  const CategoryButton = ({
    label,
    value,
    badge,
  }: {
    label: string;
    value: "all" | "deals" | "pipeline" | "forecast";
    badge?: number;
  }) => (
    <button
      onClick={() => setSelectedCategory(value)}
      className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
        selectedCategory === value
          ? "bg-blue-600 text-white"
          : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
      } flex items-center gap-2`}
    >
      <span>{label}</span>
      {badge !== undefined && (
        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-opacity-20 bg-slate-700">
          {badge}
        </span>
      )}
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                Sales & Revenue Operations
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Real-time pipeline, forecast, and deal intelligence
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onRefresh}
                disabled={isLoading}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                title="Refresh metrics"
              >
                <RefreshCw
                  className={`w-5 h-5 text-slate-600 dark:text-slate-400 ${isLoading ? "animate-spin" : ""}`}
                />
              </button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex gap-3 items-end">
            <div className="flex-1 relative max-w-md">
              <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search metrics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex gap-2">
              <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                <Filter className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              </button>
              <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                <Download className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Data Quality Alert */}
      {dataQuality.overall_score < 80 && (
        <div className="max-w-7xl mx-auto px-6 py-4">
          <DataGapPrompt status={dataQuality} onConnectClick={onConnectTools} compact={false} />
        </div>
      )}

      {/* Summary Cards */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wide">
                  Health Score
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-2">
                  {summary.healthScore}%
                </p>
              </div>
              <Target className="w-8 h-8 text-blue-500" />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wide">
                  Total Metrics
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-2">
                  {summary.totalMetrics}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-emerald-500" />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wide">
                  Critical
                </p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-2">
                  {summary.criticalCount}
                </p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wide">
                  Warnings
                </p>
                <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-2">
                  {summary.warningCount}
                </p>
              </div>
              <Clock className="w-8 h-8 text-amber-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="max-w-7xl mx-auto px-6 py-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex gap-2 overflow-x-auto pb-2">
          <CategoryButton label="All" value="all" badge={metrics.length} />
          <CategoryButton label="Deals" value="deals" badge={groupedMetrics.deals?.length} />
          <CategoryButton
            label="Pipeline"
            value="pipeline"
            badge={groupedMetrics.pipeline?.length}
          />
          <CategoryButton
            label="Forecast"
            value="forecast"
            badge={groupedMetrics.forecast?.length}
          />
        </div>
      </div>

      {/* Metrics Grid + Cross-Domain Context */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main metrics grid (3 columns) */}
          <div className="lg:col-span-3">
            {filteredMetrics.length === 0 ? (
              <div className="text-center py-12">
                <AlertCircle className="w-8 h-8 text-slate-400 mx-auto mb-3" />
                <p className="text-slate-600 dark:text-slate-400">No metrics found</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredMetrics.map((metric) => (
                  <SpineCard
                    key={metric.metric_id}
                    metric={metric}
                    showTrend
                    className="cursor-pointer hover:shadow-lg"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Cross-domain context sidebar (1 column) */}
          {crossDomainContext && (
            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 sticky top-24">
                <CrossDomainContext
                  current_domain="sales"
                  secondary_context={crossDomainContext.secondary_context || {}}
                  cross_domain_actions={crossDomainContext.cross_domain_actions || []}
                  onCrossDomainNavigate={onCrossDomainNavigate}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
