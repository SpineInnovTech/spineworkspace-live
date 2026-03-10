// Deploy trigger 2025-03-07
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./app.css";
import { initializeAnalytics } from "./lib/analytics";
import { initializePerformanceMonitoring } from "./lib/performance-monitor";
import { conversionOptimizer } from "./lib/conversion-optimizer";
import { allABTests, allConversionFunnels } from "./lib/conversion-tests";

// Initialize analytics, performance monitoring, and conversion optimization as early as possible
initializeAnalytics();
initializePerformanceMonitoring();

// Initialize conversion optimization with pre-configured tests
allABTests.forEach(test => conversionOptimizer.loadABTest(test));
allConversionFunnels.forEach(funnel => conversionOptimizer.loadFunnel(funnel));

console.log('[Conversion] A/B tests and funnels loaded:', {
  tests: allABTests.length,
  funnels: allConversionFunnels.length,
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
