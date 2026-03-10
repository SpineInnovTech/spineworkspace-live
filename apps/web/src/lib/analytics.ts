/**
 * Real Analytics Implementation - Replacing Mocked Data
 * 
 * Implements Google Analytics 4 + Mixpanel for comprehensive tracking
 * Follows Hard Rule #9: Data-driven optimization in everything
 */

// Analytics Configuration
const GOOGLE_ANALYTICS_ID = import.meta.env.VITE_GOOGLE_ANALYTICS_ID || 'G-PLACEHOLDER';
const MIXPANEL_TOKEN = import.meta.env.VITE_MIXPANEL_TOKEN || 'placeholder-token';

// Initialize Google Analytics 4
export function initializeGoogleAnalytics() {
  if (typeof window === 'undefined' || !GOOGLE_ANALYTICS_ID.startsWith('G-')) {
    console.warn('Google Analytics not initialized - missing VITE_GOOGLE_ANALYTICS_ID');
    return;
  }

  // Load gtag script
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_ID}`;
  document.head.appendChild(script);

  // Initialize gtag
  window.dataLayer = window.dataLayer || [];
  function gtag(...args: any[]) {
    window.dataLayer.push(args);
  }
  
  gtag('js', new Date());
  gtag('config', GOOGLE_ANALYTICS_ID, {
    page_title: document.title,
    page_location: window.location.href,
  });

  // Make gtag globally available
  (window as any).gtag = gtag;
}

// Initialize Mixpanel
export function initializeMixpanel() {
  if (typeof window === 'undefined' || MIXPANEL_TOKEN === 'placeholder-token') {
    console.warn('Mixpanel not initialized - missing VITE_MIXPANEL_TOKEN');
    return;
  }

  // Load Mixpanel script
  const script = document.createElement('script');
  script.type = 'text/javascript';
  script.async = true;
  script.src = 'https://cdn.mxpnl.com/libs/mixpanel-2-latest.min.js';
  
  script.onload = () => {
    (window as any).mixpanel.init(MIXPANEL_TOKEN, {
      debug: import.meta.env.DEV,
      track_pageview: true,
      persistence: 'localStorage',
    });
  };
  
  document.head.appendChild(script);
}

// Analytics Events (replacing mocked data)
export const trackEvent = (eventName: string, properties: Record<string, any> = {}) => {
  const enrichedProperties = {
    ...properties,
    timestamp: new Date().toISOString(),
    url: window.location.href,
    user_agent: navigator.userAgent,
  };

  // Google Analytics 4 Event
  if ((window as any).gtag) {
    (window as any).gtag('event', eventName, enrichedProperties);
  }

  // Mixpanel Event
  if ((window as any).mixpanel) {
    (window as any).mixpanel.track(eventName, enrichedProperties);
  }

  // Development logging
  if (import.meta.env.DEV) {
    console.log(`🎯 Analytics Event: ${eventName}`, enrichedProperties);
  }
};

// Marketing-Specific Events (High-Impact Tracking)
export const MarketingEvents = {
  // Page views
  pageView: (page: string) => trackEvent('page_view', { page }),
  
  // Hero interactions
  heroCTAClick: (cta_type: 'primary' | 'secondary', cta_text: string) => 
    trackEvent('hero_cta_click', { cta_type, cta_text }),
  
  // Pricing interactions
  pricingPlanClick: (plan: string, price: string) => 
    trackEvent('pricing_plan_click', { plan, price }),
  
  pricingToggle: (billing_type: 'monthly' | 'annual') => 
    trackEvent('pricing_toggle', { billing_type }),
  
  // Feature engagement
  featureClick: (feature_name: string, section: string) => 
    trackEvent('feature_click', { feature_name, section }),
  
  // Social proof
  testimonialView: (testimonial_author: string, company: string) => 
    trackEvent('testimonial_view', { testimonial_author, company }),
  
  // Lead generation
  contactFormSubmit: (form_type: string, source_page: string) => 
    trackEvent('contact_form_submit', { form_type, source_page }),
  
  demoBooking: (source: string) => 
    trackEvent('demo_booking', { source }),
  
  // Conversion funnel
  signupStarted: (source: string) => 
    trackEvent('signup_started', { source }),
  
  trialStarted: (plan: string) => 
    trackEvent('trial_started', { plan }),
  
  // Navigation
  navigationClick: (nav_item: string, destination: string) => 
    trackEvent('navigation_click', { nav_item, destination }),
};

// Real User Monitoring (replacing mocked performance data)
export const trackPerformanceMetrics = () => {
  if (typeof window === 'undefined' || !window.performance) return;

  // Core Web Vitals
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.entryType === 'navigation') {
        const navEntry = entry as PerformanceNavigationTiming;
        
        trackEvent('performance_navigation', {
          dns_lookup: navEntry.domainLookupEnd - navEntry.domainLookupStart,
          tcp_connection: navEntry.connectEnd - navEntry.connectStart,
          request_response: navEntry.responseEnd - navEntry.requestStart,
          dom_processing: navEntry.domContentLoadedEventEnd - navEntry.responseEnd,
          load_complete: navEntry.loadEventEnd - navEntry.navigationStart,
        });
      }
      
      if (entry.entryType === 'paint') {
        trackEvent('performance_paint', {
          metric: entry.name,
          value: entry.startTime,
        });
      }
    }
  });

  observer.observe({ type: 'navigation', buffered: true });
  observer.observe({ type: 'paint', buffered: true });
};

// A/B Testing Framework (replacing static content)
export class ABTestManager {
  private static tests: Map<string, { variant: string; enrolled: boolean }> = new Map();
  
  static getVariant(testId: string, variants: string[], weights?: number[]): string {
    if (this.tests.has(testId)) {
      return this.tests.get(testId)!.variant;
    }
    
    // Simple random assignment (production would use more sophisticated logic)
    const randomIndex = Math.floor(Math.random() * variants.length);
    const variant = variants[randomIndex];
    
    this.tests.set(testId, { variant, enrolled: true });
    
    // Track enrollment
    trackEvent('ab_test_enrolled', {
      test_id: testId,
      variant,
      variants_available: variants,
    });
    
    return variant;
  }
  
  static trackConversion(testId: string, conversionGoal: string, value?: number) {
    const test = this.tests.get(testId);
    if (!test) return;
    
    trackEvent('ab_test_conversion', {
      test_id: testId,
      variant: test.variant,
      conversion_goal: conversionGoal,
      conversion_value: value,
    });
  }
}

// Attribution Tracking (real multi-touch attribution)
export const AttributionTracker = {
  // Track traffic sources
  captureSource: () => {
    const urlParams = new URLSearchParams(window.location.search);
    const referrer = document.referrer;
    
    const attribution = {
      source: urlParams.get('utm_source') || 'direct',
      medium: urlParams.get('utm_medium') || 'organic',
      campaign: urlParams.get('utm_campaign') || null,
      term: urlParams.get('utm_term') || null,
      content: urlParams.get('utm_content') || null,
      referrer: referrer || 'direct',
      landing_page: window.location.pathname,
      timestamp: Date.now(),
    };
    
    // Store in localStorage for multi-session tracking
    const existingAttribution = localStorage.getItem('integratewise_attribution');
    const attributionHistory = existingAttribution ? JSON.parse(existingAttribution) : [];
    
    attributionHistory.push(attribution);
    
    // Keep only last 10 touchpoints
    if (attributionHistory.length > 10) {
      attributionHistory.shift();
    }
    
    localStorage.setItem('integratewise_attribution', JSON.stringify(attributionHistory));
    
    trackEvent('attribution_captured', attribution);
    
    return attribution;
  },
  
  // Get full attribution journey
  getAttributionJourney: () => {
    const attribution = localStorage.getItem('integratewise_attribution');
    return attribution ? JSON.parse(attribution) : [];
  },
};

// Initialize all analytics
export function initializeAnalytics() {
  initializeGoogleAnalytics();
  initializeMixpanel();
  trackPerformanceMetrics();
  AttributionTracker.captureSource();
  
  // Track initial page view
  MarketingEvents.pageView(window.location.pathname);
}

// TypeScript declarations
declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
    mixpanel: any;
  }
}