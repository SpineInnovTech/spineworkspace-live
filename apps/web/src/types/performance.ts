/**
 * Performance Monitoring Types (P1 Performance Excellence)
 * 
 * Type definitions for Core Web Vitals, custom metrics, and monitoring
 */

// Core Web Vitals metric names (Google standard)
export type CoreWebVitalName = 'CLS' | 'FID' | 'FCP' | 'LCP' | 'TTFB' | 'INP';

// Performance rating based on thresholds
export type PerformanceRating = 'good' | 'needs-improvement' | 'poor';

// Device types for performance context
export type DeviceType = 'mobile' | 'tablet' | 'desktop';

// Connection types
export type ConnectionType = 'slow-2g' | '2g' | '3g' | '4g' | '5g' | 'unknown';

// Browser types
export type BrowserType = 'chrome' | 'firefox' | 'safari' | 'edge' | 'opera' | 'other';

// Performance metric interface
export interface PerformanceMetric {
  // Identification
  name: string;
  id?: string;
  
  // Values
  value: number;
  delta?: number;
  unit: string;
  
  // Classification
  rating: PerformanceRating;
  threshold: {
    good: number;
    poor: number;
  };
  
  // Metadata
  description: string;
  category: 'core-web-vital' | 'custom' | 'resource' | 'navigation';
  timestamp: number;
  entries?: PerformanceEntry[];
}

// Session-level performance data
export interface PerformanceSession {
  sessionId: string;
  startTime: number;
  endTime?: number;
  
  // Page context
  url: string;
  pathname: string;
  referrer: string;
  
  // Device & Environment
  deviceType: DeviceType;
  connectionType: ConnectionType;
  deviceMemory: number;
  browserType: BrowserType;
  userAgent: string;
  
  // Metrics
  coreWebVitals: Record<CoreWebVitalName, PerformanceMetric>;
  customMetrics: PerformanceMetric[];
  resourceMetrics: ResourcePerformanceMetric[];
  
  // Aggregated scores
  overallScore: number;
  overallRating: PerformanceRating;
}

// Resource loading performance
export interface ResourcePerformanceMetric {
  name: string;
  type: string; // script, stylesheet, image, etc.
  size: number;
  loadTime: number;
  rating: PerformanceRating;
  isBlocking: boolean;
  isCritical: boolean;
}

// Long task tracking
export interface LongTask {
  startTime: number;
  duration: number;
  source?: string;
  attribution?: Array<{
    name: string;
    containerType: string;
    containerName: string;
  }>;
}

// Layout shift tracking
export interface LayoutShift {
  startTime: number;
  value: number;
  sources: Array<{
    element: string;
    previousRect: DOMRect;
    currentRect: DOMRect;
  }>;
  hadRecentInput: boolean;
}

// Performance budget configuration
export interface PerformanceBudget {
  // Core Web Vitals targets
  lcp: number;        // Largest Contentful Paint target (ms)
  fid: number;        // First Input Delay target (ms) 
  cls: number;        // Cumulative Layout Shift target
  fcp: number;        // First Contentful Paint target (ms)
  ttfb: number;       // Time to First Byte target (ms)
  
  // Custom targets
  pageLoad: number;   // Complete page load target (ms)
  bundleSize: number; // JavaScript bundle size target (KB)
  tti: number;        // Time to Interactive target (ms)
  
  // Resource budgets
  maxResources: number;
  maxResourceSize: number;
  maxImageSize: number;
}

// Performance alert configuration
export interface PerformanceAlert {
  id: string;
  name: string;
  description: string;
  metric: string;
  threshold: number;
  comparison: 'greater' | 'less' | 'equal';
  severity: 'low' | 'medium' | 'high' | 'critical';
  isEnabled: boolean;
  
  // Notification settings
  notifyEmail: boolean;
  notifySlack: boolean;
  notifyWebhook: boolean;
}

// Performance monitoring configuration
export interface PerformanceConfig {
  // Monitoring settings
  isEnabled: boolean;
  sampleRate: number; // 0.0 - 1.0
  reportInterval: number; // ms
  
  // Data retention
  retentionDays: number;
  maxSessionsPerDay: number;
  
  // Budgets and alerts
  budget: PerformanceBudget;
  alerts: PerformanceAlert[];
  
  // Integration settings
  sendToGA: boolean;
  sendToMixpanel: boolean;
  sendToCustomEndpoint: boolean;
  customEndpoint?: string;
}

// API response types
export interface PerformanceMetricsResponse {
  success: boolean;
  data: {
    session: PerformanceSession;
    metrics: PerformanceMetric[];
    trends: PerformanceTrend[];
  };
  message?: string;
}

export interface PerformanceTrend {
  metric: string;
  timeframe: '24h' | '7d' | '30d';
  values: Array<{
    timestamp: number;
    value: number;
    rating: PerformanceRating;
  }>;
  trend: 'improving' | 'stable' | 'degrading';
  changePercent: number;
}

// Dashboard display types
export interface PerformanceDashboardData {
  overallScore: number;
  overallRating: PerformanceRating;
  coreWebVitals: PerformanceMetric[];
  customMetrics: PerformanceMetric[];
  deviceInfo: {
    type: DeviceType;
    connection: ConnectionType;
    memory: number;
    browser: BrowserType;
  };
  recommendations: PerformanceRecommendation[];
  lastUpdated: number;
}

export interface PerformanceRecommendation {
  id: string;
  type: 'improvement' | 'warning' | 'info';
  title: string;
  description: string;
  impact: 'low' | 'medium' | 'high';
  effort: 'low' | 'medium' | 'high';
  metric?: string;
  currentValue?: number;
  targetValue?: number;
}

// Event types for analytics
export interface PerformanceAnalyticsEvent {
  event: 'web_vital_measured' | 'performance_budget_exceeded' | 'slow_resource_detected' | 'long_task_detected';
  sessionId: string;
  timestamp: number;
  
  // Event-specific data
  metric?: string;
  value?: number;
  rating?: PerformanceRating;
  resource?: string;
  duration?: number;
  
  // Context
  url: string;
  deviceType: DeviceType;
  connectionType: ConnectionType;
  
  // User context (if available)
  userId?: string;
  tenantId?: string;
}