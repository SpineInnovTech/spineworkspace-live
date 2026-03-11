/**
 * Mobile-Optimized Performance Dashboard (P1 Performance Excellence)
 * 
 * Real-time Core Web Vitals monitoring and performance metrics
 * Following Hard Rule #4: Performance non-negotiable (<2s load, <100ms FID)
 */

import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Activity,
  Zap,
  Clock,
  Target,
  Gauge,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Smartphone,
  Wifi,
  HardDrive,
  BarChart3,
  Info,
  Eye,
} from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { 
  MobileGrid, 
  MobileCard, 
  MobileButton, 
  MobileListItem,
  MobileTabs 
} from "../ui/mobile-optimized";
import { 
  AccessibleHeading,
  StatusAnnouncer,
  AccessibleLoading 
} from "../ui/accessibility-utils";
import { PERFORMANCE_THRESHOLDS } from "@/lib/performance-monitor";

interface PerformanceMetric {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  threshold: {
    good: number;
    poor: number;
  };
  unit: string;
  description: string;
}

// Mock real-time data - in production, this would come from the performance API
const mockCoreWebVitals: PerformanceMetric[] = [
  {
    name: 'LCP',
    value: 1847,
    rating: 'good',
    threshold: { good: 2500, poor: 4000 },
    unit: 'ms',
    description: 'Largest Contentful Paint - loading performance'
  },
  {
    name: 'FID',
    value: 23,
    rating: 'good', 
    threshold: { good: 100, poor: 300 },
    unit: 'ms',
    description: 'First Input Delay - interactivity'
  },
  {
    name: 'CLS',
    value: 0.08,
    rating: 'good',
    threshold: { good: 0.1, poor: 0.25 },
    unit: '',
    description: 'Cumulative Layout Shift - visual stability'
  },
  {
    name: 'FCP',
    value: 1234,
    rating: 'good',
    threshold: { good: 1800, poor: 3000 },
    unit: 'ms',
    description: 'First Contentful Paint - perceived loading'
  },
];

const mockCustomMetrics: PerformanceMetric[] = [
  {
    name: 'Page Load',
    value: 1543,
    rating: 'good',
    threshold: { good: 2000, poor: 4000 },
    unit: 'ms',
    description: 'Complete page load time'
  },
  {
    name: 'Bundle Size',
    value: 387,
    rating: 'good',
    threshold: { good: 500, poor: 1000 },
    unit: 'KB',
    description: 'Initial JavaScript bundle size'
  },
  {
    name: 'TTI',
    value: 2847,
    rating: 'good',
    threshold: { good: 3800, poor: 7300 },
    unit: 'ms',
    description: 'Time to Interactive'
  },
  {
    name: 'TTFB',
    value: 234,
    rating: 'good',
    threshold: { good: 600, poor: 1500 },
    unit: 'ms',
    description: 'Time to First Byte - server response'
  },
];

export function PerformanceDashboardMobile() {
  const isMobile = useIsMobile();
  const [activeTab, setActiveTab] = useState('vitals');
  const [coreWebVitals, setCoreWebVitals] = useState<PerformanceMetric[]>([]);
  const [customMetrics, setCustomMetrics] = useState<PerformanceMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  // Simulate real-time performance data loading
  useEffect(() => {
    loadPerformanceData();
    
    // Set up real-time updates every 10 seconds
    const interval = setInterval(() => {
      updatePerformanceData();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const loadPerformanceData = async () => {
    setLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // In production: fetch from /api/v1/analytics/performance
    setCoreWebVitals(mockCoreWebVitals);
    setCustomMetrics(mockCustomMetrics);
    
    setLoading(false);
    setStatusMessage('Performance data loaded');
  };

  const updatePerformanceData = () => {
    // Simulate small variations in metrics (real-time updates)
    setCoreWebVitals(prev => prev.map(metric => ({
      ...metric,
      value: metric.value + (Math.random() - 0.5) * 100,
      rating: getUpdatedRating(metric, metric.value + (Math.random() - 0.5) * 100),
    })));
    
    setCustomMetrics(prev => prev.map(metric => ({
      ...metric,
      value: metric.value + (Math.random() - 0.5) * (metric.name === 'Bundle Size' ? 10 : 100),
      rating: getUpdatedRating(metric, metric.value + (Math.random() - 0.5) * 100),
    })));
  };

  const getUpdatedRating = (metric: PerformanceMetric, newValue: number): 'good' | 'needs-improvement' | 'poor' => {
    if (newValue <= metric.threshold.good) return 'good';
    if (newValue <= metric.threshold.poor) return 'needs-improvement';
    return 'poor';
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setStatusMessage('Refreshing performance data...');
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    await loadPerformanceData();
    
    setRefreshing(false);
    setStatusMessage('Performance data refreshed');
  };

  const getRatingColor = (rating: string) => {
    switch (rating) {
      case 'good': return 'text-emerald-400';
      case 'needs-improvement': return 'text-yellow-400';
      case 'poor': return 'text-red-400';
      default: return 'text-slate-400';
    }
  };

  const getRatingIcon = (rating: string) => {
    switch (rating) {
      case 'good': return <CheckCircle className="w-4 h-4" />;
      case 'needs-improvement': return <AlertTriangle className="w-4 h-4" />;
      case 'poor': return <TrendingDown className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getMetricIcon = (name: string) => {
    switch (name) {
      case 'LCP': return <Eye className="w-5 h-5 text-purple-400" />;
      case 'FID': return <Zap className="w-5 h-5 text-blue-400" />;
      case 'CLS': return <Target className="w-5 h-5 text-green-400" />;
      case 'FCP': return <Activity className="w-5 h-5 text-orange-400" />;
      case 'Page Load': return <Clock className="w-5 h-5 text-emerald-400" />;
      case 'Bundle Size': return <HardDrive className="w-5 h-5 text-cyan-400" />;
      case 'TTI': return <Gauge className="w-5 h-5 text-pink-400" />;
      case 'TTFB': return <TrendingUp className="w-5 h-5 text-indigo-400" />;
      default: return <BarChart3 className="w-5 h-5 text-slate-400" />;
    }
  };

  const formatValue = (value: number, unit: string) => {
    if (unit === '') return value.toFixed(2); // CLS has no unit
    if (unit === 'KB') return Math.round(value).toString();
    return Math.round(value).toString();
  };

  const getScoreLabel = (rating: string) => {
    switch (rating) {
      case 'good': return 'Excellent';
      case 'needs-improvement': return 'Good';
      case 'poor': return 'Poor';
      default: return 'Unknown';
    }
  };

  const getOverallScore = () => {
    const allMetrics = [...coreWebVitals, ...customMetrics];
    const goodCount = allMetrics.filter(m => m.rating === 'good').length;
    const totalCount = allMetrics.length;
    const percentage = Math.round((goodCount / totalCount) * 100);
    
    if (percentage >= 90) return { score: percentage, rating: 'good', label: 'Excellent' };
    if (percentage >= 70) return { score: percentage, rating: 'needs-improvement', label: 'Good' };
    return { score: percentage, rating: 'poor', label: 'Needs Work' };
  };

  const tabs = [
    { id: 'vitals', label: 'Core Vitals', icon: <Activity className="w-4 h-4" /> },
    { id: 'custom', label: 'Custom', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'device', label: 'Device', icon: <Smartphone className="w-4 h-4" /> },
  ];

  if (loading) {
    return (
      <div className={`${isMobile ? 'p-4' : 'p-6'} h-full flex items-center justify-center`}>
        <AccessibleLoading label="Loading performance dashboard" size="lg" />
      </div>
    );
  }

  const overallScore = getOverallScore();

  return (
    <div className={`${isMobile ? 'p-4 space-y-4' : 'p-6 space-y-6'} h-full overflow-y-auto`}>
      {/* Status Announcer */}
      {statusMessage && <StatusAnnouncer message={statusMessage} />}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <AccessibleHeading level={1} className="text-2xl font-bold text-white">
            Performance Monitor
          </AccessibleHeading>
          <p className="text-slate-400 text-sm mt-1">
            Real-time Core Web Vitals & performance metrics
          </p>
        </div>

        <MobileButton
          onClick={handleRefresh}
          disabled={refreshing}
          loading={refreshing}
          variant="primary"
          size="md"
          icon={<RefreshCw className="w-4 h-4" />}
          aria-label="Refresh performance data"
        >
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </MobileButton>
      </div>

      {/* Overall Performance Score */}
      <MobileCard padding="md">
        <div className="text-center space-y-3">
          <div className="flex items-center justify-center">
            <div className={`text-5xl font-bold ${getRatingColor(overallScore.rating)}`}>
              {overallScore.score}
            </div>
            <div className="text-2xl text-slate-400 ml-1">/100</div>
          </div>
          
          <div className="space-y-1">
            <div className={`text-lg font-semibold ${getRatingColor(overallScore.rating)}`}>
              {overallScore.label}
            </div>
            <div className="text-sm text-slate-400">
              Overall Performance Score
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 pt-2">
            <div className={getRatingColor(overallScore.rating)}>
              {getRatingIcon(overallScore.rating)}
            </div>
            <span className="text-sm text-slate-300">
              {coreWebVitals.filter(m => m.rating === 'good').length + customMetrics.filter(m => m.rating === 'good').length} of {coreWebVitals.length + customMetrics.length} metrics passing
            </span>
          </div>
        </div>
      </MobileCard>

      {/* Tabs */}
      <MobileTabs
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        variant="pills"
      />

      {/* Tab Content */}
      <div role="tabpanel" id={`tabpanel-${activeTab}`}>
        {activeTab === 'vitals' && (
          <div className="space-y-4">
            <MobileCard padding="md">
              <AccessibleHeading level={2} className="text-lg font-semibold text-white mb-4">
                Core Web Vitals
              </AccessibleHeading>
              
              <div className="space-y-3">
                {coreWebVitals.map((metric) => (
                  <MobileListItem
                    key={metric.name}
                    leftIcon={getMetricIcon(metric.name)}
                    rightIcon={
                      <div className="flex items-center gap-2">
                        <div className={`text-sm font-mono ${getRatingColor(metric.rating)}`}>
                          {formatValue(metric.value, metric.unit)}{metric.unit}
                        </div>
                        <div className={getRatingColor(metric.rating)}>
                          {getRatingIcon(metric.rating)}
                        </div>
                      </div>
                    }
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{metric.name}</span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        metric.rating === 'good' ? 'bg-emerald-500/20 text-emerald-400' :
                        metric.rating === 'needs-improvement' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {getScoreLabel(metric.rating)}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {metric.description}
                    </div>
                  </MobileListItem>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-700">
                <div className="text-xs text-slate-400 text-center">
                  Core Web Vitals are Google's official metrics for user experience
                </div>
              </div>
            </MobileCard>
          </div>
        )}

        {activeTab === 'custom' && (
          <div className="space-y-4">
            <MobileCard padding="md">
              <AccessibleHeading level={2} className="text-lg font-semibold text-white mb-4">
                Custom Performance Metrics
              </AccessibleHeading>
              
              <div className="space-y-3">
                {customMetrics.map((metric) => (
                  <MobileListItem
                    key={metric.name}
                    leftIcon={getMetricIcon(metric.name)}
                    rightIcon={
                      <div className="flex items-center gap-2">
                        <div className={`text-sm font-mono ${getRatingColor(metric.rating)}`}>
                          {formatValue(metric.value, metric.unit)}{metric.unit}
                        </div>
                        <div className={getRatingColor(metric.rating)}>
                          {getRatingIcon(metric.rating)}
                        </div>
                      </div>
                    }
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{metric.name}</span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        metric.rating === 'good' ? 'bg-emerald-500/20 text-emerald-400' :
                        metric.rating === 'needs-improvement' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {getScoreLabel(metric.rating)}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {metric.description}
                    </div>
                  </MobileListItem>
                ))}
              </div>
            </MobileCard>
          </div>
        )}

        {activeTab === 'device' && (
          <div className="space-y-4">
            <MobileCard padding="md">
              <AccessibleHeading level={2} className="text-lg font-semibold text-white mb-4">
                Device & Network Info
              </AccessibleHeading>
              
              <div className="space-y-3">
                <MobileListItem
                  leftIcon={<Smartphone className="w-5 h-5 text-blue-400" />}
                  rightIcon={<span className="text-sm text-slate-400">{isMobile ? 'Mobile' : 'Desktop'}</span>}
                >
                  Device Type
                  <span className="text-xs text-slate-500 block">Current device detection</span>
                </MobileListItem>

                <MobileListItem
                  leftIcon={<Wifi className="w-5 h-5 text-emerald-400" />}
                  rightIcon={<span className="text-sm text-slate-400">4G</span>}
                >
                  Connection
                  <span className="text-xs text-slate-500 block">Network connection type</span>
                </MobileListItem>

                <MobileListItem
                  leftIcon={<HardDrive className="w-5 h-5 text-purple-400" />}
                  rightIcon={<span className="text-sm text-slate-400">8 GB</span>}
                >
                  Device Memory
                  <span className="text-xs text-slate-500 block">Available system memory</span>
                </MobileListItem>

                <MobileListItem
                  leftIcon={<BarChart3 className="w-5 h-5 text-orange-400" />}
                  rightIcon={<span className="text-sm text-slate-400">Chrome 130</span>}
                >
                  Browser
                  <span className="text-xs text-slate-500 block">User agent and version</span>
                </MobileListItem>
              </div>
            </MobileCard>

            {/* Performance Recommendations */}
            <MobileCard padding="md">
              <AccessibleHeading level={2} className="text-lg font-semibold text-white mb-4">
                Recommendations
              </AccessibleHeading>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                  <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium text-emerald-300">
                      Excellent LCP Performance
                    </div>
                    <div className="text-xs text-emerald-400/80 mt-1">
                      Your page loads fast with LCP under 2.5s target
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                  <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium text-blue-300">
                      Monitor Bundle Growth
                    </div>
                    <div className="text-xs text-blue-400/80 mt-1">
                      Current bundle size is good but watch for code splitting opportunities
                    </div>
                  </div>
                </div>
              </div>
            </MobileCard>
          </div>
        )}
      </div>
    </div>
  );
}