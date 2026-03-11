/**
 * Performance Monitoring System (P1 Performance Excellence)
 * 
 * Real User Monitoring (RUM) with Core Web Vitals tracking
 * Following Hard Rule #4: Performance non-negotiable (<2s load, <100ms FID)
 */

// Types for Web Vitals metrics
export interface WebVitalMetric {
  name: 'CLS' | 'FID' | 'FCP' | 'LCP' | 'TTFB' | 'INP';
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
  id: string;
  entries: PerformanceEntry[];
  navigationType: string;
}

export interface PerformanceMetrics {
  // Core Web Vitals (Google's official metrics)
  cls: number;    // Cumulative Layout Shift (<0.1 = good)
  fid: number;    // First Input Delay (<100ms = good) 
  fcp: number;    // First Contentful Paint (<1.8s = good)
  lcp: number;    // Largest Contentful Paint (<2.5s = good)
  ttfb: number;   // Time to First Byte (<600ms = good)
  inp: number;    // Interaction to Next Paint (<200ms = good)
  
  // Custom metrics
  pageLoadTime: number;
  domContentLoaded: number;
  timeToInteractive: number;
  bundleSize: number;
  
  // Mobile-specific metrics
  isMobile: boolean;
  connectionType: string;
  deviceMemory: number;
  
  // Context
  url: string;
  userAgent: string;
  timestamp: number;
  sessionId: string;
}

// Performance thresholds following Hard Rule #4
export const PERFORMANCE_THRESHOLDS = {
  // Core Web Vitals (Google standards)
  CLS_GOOD: 0.1,
  CLS_POOR: 0.25,
  FID_GOOD: 100,
  FID_POOR: 300,
  FCP_GOOD: 1800,
  FCP_POOR: 3000,
  LCP_GOOD: 2500,
  LCP_POOR: 4000,
  TTFB_GOOD: 600,
  TTFB_POOR: 1500,
  INP_GOOD: 200,
  INP_POOR: 500,
  
  // Custom thresholds (Hard Rule #4)
  PAGE_LOAD_GOOD: 2000,     // <2s page load
  PAGE_LOAD_POOR: 4000,
  BUNDLE_SIZE_GOOD: 500000,  // <500KB initial bundle
  BUNDLE_SIZE_POOR: 1000000,
  TTI_GOOD: 3800,           // <3.8s Time to Interactive
  TTI_POOR: 7300,
} as const;

// Global session tracking
let sessionId: string | null = null;
let performanceEntries: PerformanceEntry[] = [];

export function initializePerformanceMonitoring() {
  // Generate session ID
  sessionId = `perf_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  // Initialize Web Vitals monitoring
  initializeWebVitals();
  
  // Monitor resource loading
  initializeResourceMonitoring();
  
  // Monitor long tasks
  initializeLongTaskMonitoring();
  
  // Monitor layout shifts
  initializeLayoutShiftMonitoring();
  
  // Send initial page load metrics
  scheduleMetricsReporting();
  
  console.log('[Performance] Monitoring initialized', { sessionId });
}

function initializeWebVitals() {
  // Use web-vitals library if available, fallback to manual implementation
  if (typeof window !== 'undefined') {
    // Import web-vitals dynamically to avoid SSR issues
    import('web-vitals').then(({ onCLS, onFID, onFCP, onLCP, onTTFB, onINP }) => {
      onCLS((metric) => reportWebVital(metric as WebVitalMetric));
      onFID((metric) => reportWebVital(metric as WebVitalMetric));
      onFCP((metric) => reportWebVital(metric as WebVitalMetric));
      onLCP((metric) => reportWebVital(metric as WebVitalMetric));
      onTTFB((metric) => reportWebVital(metric as WebVitalMetric));
      onINP((metric) => reportWebVital(metric as WebVitalMetric));
    }).catch(() => {
      // Fallback to manual metrics if web-vitals library not available
      initializeManualWebVitals();
    });
  }
}

function initializeManualWebVitals() {
  // Manual FCP tracking
  if ('PerformanceObserver' in window) {
    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry) => {
        if (entry.entryType === 'paint' && entry.name === 'first-contentful-paint') {
          reportMetric('FCP', entry.startTime, 'manual');
        }
      });
    });
    observer.observe({ entryTypes: ['paint'] });
  }
  
  // Manual LCP tracking
  if ('PerformanceObserver' in window) {
    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1];
      if (lastEntry) {
        reportMetric('LCP', lastEntry.startTime, 'manual');
      }
    });
    observer.observe({ entryTypes: ['largest-contentful-paint'] });
  }
}

function initializeResourceMonitoring() {
  if ('PerformanceObserver' in window) {
    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry) => {
        performanceEntries.push(entry);
        
        // Track slow resources
        if (entry.duration > 1000) {
          reportSlowResource(entry);
        }
      });
    });
    observer.observe({ entryTypes: ['resource'] });
  }
}

function initializeLongTaskMonitoring() {
  if ('PerformanceObserver' in window) {
    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry) => {
        // Long tasks (>50ms) impact responsiveness
        if (entry.duration > 50) {
          reportLongTask(entry);
        }
      });
    });
    observer.observe({ entryTypes: ['longtask'] });
  }
}

function initializeLayoutShiftMonitoring() {
  if ('PerformanceObserver' in window) {
    let clsValue = 0;
    let sessionValue = 0;
    let sessionEntries: any[] = [];
    
    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      
      entries.forEach((entry: any) => {
        if (!entry.hadRecentInput) {
          const firstSessionEntry = sessionEntries[0];
          const lastSessionEntry = sessionEntries[sessionEntries.length - 1];
          
          if (sessionValue && 
              entry.startTime - lastSessionEntry.startTime < 1000 &&
              entry.startTime - firstSessionEntry.startTime < 5000) {
            sessionValue += entry.value;
            sessionEntries.push(entry);
          } else {
            sessionValue = entry.value;
            sessionEntries = [entry];
          }
          
          if (sessionValue > clsValue) {
            clsValue = sessionValue;
            reportMetric('CLS', clsValue, 'manual');
          }
        }
      });
    });
    
    observer.observe({ entryTypes: ['layout-shift'] });
  }
}

function reportWebVital(metric: WebVitalMetric) {
  // Determine performance rating
  const rating = getMetricRating(metric.name, metric.value);
  
  console.log(`[Performance] ${metric.name}:`, {
    value: metric.value,
    rating,
    delta: metric.delta,
    id: metric.id,
  });
  
  // Send to analytics
  sendMetricToAnalytics({
    metric: metric.name,
    value: metric.value,
    rating,
    sessionId: sessionId!,
    url: window.location.href,
    timestamp: Date.now(),
  });
}

function reportMetric(name: string, value: number, source: string) {
  console.log(`[Performance] ${name}:`, { value, source });
  
  // Send to analytics
  sendMetricToAnalytics({
    metric: name,
    value,
    rating: getMetricRating(name as any, value),
    sessionId: sessionId!,
    url: window.location.href,
    timestamp: Date.now(),
  });
}

function reportSlowResource(entry: PerformanceEntry) {
  console.warn('[Performance] Slow resource detected:', {
    name: entry.name,
    duration: entry.duration,
    type: (entry as any).initiatorType,
  });
}

function reportLongTask(entry: PerformanceEntry) {
  console.warn('[Performance] Long task detected:', {
    duration: entry.duration,
    startTime: entry.startTime,
  });
}

function getMetricRating(name: string, value: number): 'good' | 'needs-improvement' | 'poor' {
  switch (name) {
    case 'CLS':
      return value <= PERFORMANCE_THRESHOLDS.CLS_GOOD ? 'good' : 
             value <= PERFORMANCE_THRESHOLDS.CLS_POOR ? 'needs-improvement' : 'poor';
    case 'FID':
    case 'INP':
      return value <= PERFORMANCE_THRESHOLDS.FID_GOOD ? 'good' :
             value <= PERFORMANCE_THRESHOLDS.FID_POOR ? 'needs-improvement' : 'poor';
    case 'FCP':
      return value <= PERFORMANCE_THRESHOLDS.FCP_GOOD ? 'good' :
             value <= PERFORMANCE_THRESHOLDS.FCP_POOR ? 'needs-improvement' : 'poor';
    case 'LCP':
      return value <= PERFORMANCE_THRESHOLDS.LCP_GOOD ? 'good' :
             value <= PERFORMANCE_THRESHOLDS.LCP_POOR ? 'needs-improvement' : 'poor';
    case 'TTFB':
      return value <= PERFORMANCE_THRESHOLDS.TTFB_GOOD ? 'good' :
             value <= PERFORMANCE_THRESHOLDS.TTFB_POOR ? 'needs-improvement' : 'poor';
    default:
      return 'good';
  }
}

function sendMetricToAnalytics(data: {
  metric: string;
  value: number;
  rating: string;
  sessionId: string;
  url: string;
  timestamp: number;
}) {
  // Send to Google Analytics 4 (custom event)
  if (typeof gtag !== 'undefined') {
    gtag('event', 'web_vital', {
      event_category: 'Web Vitals',
      event_label: data.metric,
      value: Math.round(data.value),
      custom_parameters: {
        metric_rating: data.rating,
        session_id: data.sessionId,
      }
    });
  }
  
  // Send to Mixpanel
  if (typeof window !== 'undefined' && (window as any).mixpanel) {
    (window as any).mixpanel.track('Web Vital Measured', {
      metric: data.metric,
      value: data.value,
      rating: data.rating,
      session_id: data.sessionId,
      url: data.url,
      timestamp: data.timestamp,
    });
  }
  
  // Send to analytics endpoint with auth headers (cross-origin safe)
  import('./api-client').then(({ getAnalyticsHeaders, getApiBaseUrl }) => {
    try {
      const baseUrl = getApiBaseUrl();
      if (baseUrl) {
        fetch(`${baseUrl}/api/v1/analytics/performance`, {
          method: 'POST',
          headers: {
            ...getAnalyticsHeaders(),
            'x-session-id': data.sessionId,
          },
          body: JSON.stringify(data),
        }).catch(error => {
          console.warn('[Performance] Failed to send metric to API:', error);
        });
      }
    } catch (_) { /* non-blocking */ }
  }).catch(() => { /* non-blocking */ });
}

function scheduleMetricsReporting() {
  // Report initial page load metrics after DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', reportPageLoadMetrics);
  } else {
    setTimeout(reportPageLoadMetrics, 0);
  }
  
  // Report comprehensive metrics after page is fully loaded
  window.addEventListener('load', () => {
    setTimeout(reportComprehensiveMetrics, 1000);
  });
  
  // Report metrics before page unload
  window.addEventListener('beforeunload', reportFinalMetrics);
}

function reportPageLoadMetrics() {
  if (!performance.timing) return;
  
  const timing = performance.timing;
  const metrics = {
    domContentLoaded: timing.domContentLoadedEventEnd - timing.navigationStart,
    pageLoadTime: timing.loadEventEnd - timing.navigationStart,
    ttfb: timing.responseStart - timing.navigationStart,
  };
  
  Object.entries(metrics).forEach(([name, value]) => {
    if (value > 0) {
      reportMetric(name, value, 'navigation-timing');
    }
  });
}

function reportComprehensiveMetrics() {
  const metrics: Partial<PerformanceMetrics> = {
    sessionId: sessionId!,
    url: window.location.href,
    timestamp: Date.now(),
    isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
    userAgent: navigator.userAgent,
  };
  
  // Add connection information if available
  const connection = (navigator as any).connection;
  if (connection) {
    metrics.connectionType = connection.effectiveType || connection.type || 'unknown';
  }
  
  // Add device memory if available
  if ('deviceMemory' in navigator) {
    metrics.deviceMemory = (navigator as any).deviceMemory;
  }
  
  // Calculate bundle size from loaded resources
  const resourceEntries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
  const scriptSize = resourceEntries
    .filter(entry => entry.initiatorType === 'script')
    .reduce((total, entry) => total + (entry.transferSize || 0), 0);
    
  metrics.bundleSize = scriptSize;
  
  console.log('[Performance] Comprehensive metrics:', metrics);
  
  // Send to analytics
  sendMetricToAnalytics({
    metric: 'comprehensive_metrics',
    value: metrics.bundleSize || 0,
    rating: 'good',
    sessionId: sessionId!,
    url: window.location.href,
    timestamp: Date.now(),
  });
}

function reportFinalMetrics() {
  // Report final session metrics
  console.log('[Performance] Session ending, final metrics:', {
    sessionId,
    duration: Date.now() - (parseInt(sessionId?.split('_')[1] || '0') || 0),
    resourceEntries: performanceEntries.length,
  });
}

// Utility functions for performance optimization
export function measureComponentRender(componentName: string) {
  return {
    start: () => performance.mark(`${componentName}_start`),
    end: () => {
      performance.mark(`${componentName}_end`);
      performance.measure(`${componentName}_render`, `${componentName}_start`, `${componentName}_end`);
      
      const measure = performance.getEntriesByName(`${componentName}_render`)[0];
      if (measure) {
        console.log(`[Performance] ${componentName} render:`, measure.duration, 'ms');
        
        // Report slow component renders
        if (measure.duration > 100) {
          console.warn(`[Performance] Slow component render: ${componentName}`, measure.duration);
        }
      }
    },
  };
}

export function measureAPICall(endpoint: string) {
  return {
    start: () => performance.mark(`api_${endpoint}_start`),
    end: () => {
      performance.mark(`api_${endpoint}_end`);
      performance.measure(`api_${endpoint}`, `api_${endpoint}_start`, `api_${endpoint}_end`);
      
      const measure = performance.getEntriesByName(`api_${endpoint}`)[0];
      if (measure) {
        console.log(`[Performance] API ${endpoint}:`, measure.duration, 'ms');
        
        // Report slow API calls
        if (measure.duration > 1000) {
          console.warn(`[Performance] Slow API call: ${endpoint}`, measure.duration);
        }
      }
    },
  };
}