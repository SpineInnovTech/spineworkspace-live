/**
 * Conversion Optimization System (P1 Conversion Optimization)
 * 
 * A/B testing framework and systematic conversion tracking
 * Following Hard Rule #3: Conversion obsession (every interaction optimized)
 */

// A/B Test Configuration
export interface ABTest {
  id: string;
  name: string;
  description: string;
  status: 'draft' | 'active' | 'paused' | 'completed';
  
  // Test configuration
  startDate: string;
  endDate?: string;
  trafficAllocation: number; // 0.0 - 1.0 (percentage of users to include)
  
  // Variants
  variants: ABVariant[];
  
  // Targeting
  targeting: ABTestTargeting;
  
  // Goals and metrics
  primaryGoal: ConversionGoal;
  secondaryGoals: ConversionGoal[];
  
  // Results
  results?: ABTestResults;
}

export interface ABVariant {
  id: string;
  name: string;
  description: string;
  trafficWeight: number; // Relative weight (e.g., 50/50 split)
  
  // Changes to apply
  changes: VariantChange[];
  
  // Metrics
  conversions: number;
  visitors: number;
  conversionRate: number;
  
  // Statistical significance
  isWinner?: boolean;
  confidenceLevel?: number;
}

export interface VariantChange {
  type: 'text' | 'color' | 'layout' | 'feature' | 'redirect';
  selector?: string;
  property?: string;
  value: string | boolean | number;
  description: string;
}

export interface ABTestTargeting {
  // Device targeting
  devices: Array<'mobile' | 'tablet' | 'desktop'>;
  
  // Geographic targeting
  countries?: string[];
  
  // User targeting
  newUsersOnly?: boolean;
  userSegments?: string[];
  
  // Page targeting
  pages: string[];
  urlPatterns?: string[];
  
  // Traffic filters
  excludeBots: boolean;
  minSessionDuration?: number;
}

export interface ConversionGoal {
  id: string;
  name: string;
  type: 'pageview' | 'click' | 'form_submit' | 'purchase' | 'signup' | 'custom';
  
  // Goal configuration
  selector?: string;
  url?: string;
  customEvent?: string;
  
  // Value tracking
  hasValue: boolean;
  valueProperty?: string;
  
  // Significance
  isPrimary: boolean;
  weight: number;
}

export interface ABTestResults {
  startDate: string;
  endDate: string;
  totalVisitors: number;
  totalConversions: number;
  
  // Variant performance
  variantResults: Array<{
    variantId: string;
    visitors: number;
    conversions: number;
    conversionRate: number;
    confidenceLevel: number;
    isStatisticallySignificant: boolean;
  }>;
  
  // Winner determination
  winnerVariantId?: string;
  winnerLift: number; // Percentage improvement
  winnerConfidence: number; // Statistical confidence
  
  // Recommendations
  recommendation: 'continue' | 'declare_winner' | 'extend_test' | 'stop_test';
  recommendationReason: string;
}

// Conversion funnel tracking
export interface ConversionFunnel {
  id: string;
  name: string;
  steps: FunnelStep[];
  
  // Performance
  totalEntries: number;
  totalCompletions: number;
  overallConversionRate: number;
  
  // Step-by-step analysis
  stepAnalysis: FunnelStepAnalysis[];
  
  // Drop-off points
  biggestDropOff: {
    fromStep: number;
    toStep: number;
    dropOffRate: number;
    users: number;
  };
}

export interface FunnelStep {
  id: string;
  name: string;
  description: string;
  order: number;
  
  // Tracking configuration
  type: 'pageview' | 'event' | 'element_click';
  identifier: string; // URL, selector, or event name
  
  // Optional conditions
  conditions?: Array<{
    property: string;
    operator: 'equals' | 'contains' | 'greater_than' | 'less_than';
    value: string | number;
  }>;
}

export interface FunnelStepAnalysis {
  stepId: string;
  stepOrder: number;
  
  // Performance metrics
  entries: number;
  exits: number;
  conversions: number;
  conversionRate: number;
  dropOffRate: number;
  
  // Time analysis
  averageTimeOnStep: number;
  medianTimeOnStep: number;
  
  // Device breakdown
  deviceBreakdown: Array<{
    device: 'mobile' | 'tablet' | 'desktop';
    entries: number;
    conversions: number;
    conversionRate: number;
  }>;
}

// Session-level tracking
export interface ConversionSession {
  sessionId: string;
  userId?: string;
  startTime: number;
  
  // Context
  deviceType: 'mobile' | 'tablet' | 'desktop';
  referrer: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  
  // A/B test assignments
  testAssignments: Array<{
    testId: string;
    variantId: string;
    assignedAt: number;
  }>;
  
  // Funnel progress
  funnelProgress: Array<{
    funnelId: string;
    currentStep: number;
    completedSteps: number[];
    startedAt: number;
    lastActivity: number;
  }>;
  
  // Conversions achieved
  conversions: Array<{
    goalId: string;
    achievedAt: number;
    value?: number;
    metadata?: Record<string, any>;
  }>;
  
  // Session metrics
  pageViews: number;
  timeOnSite: number;
  bounced: boolean;
}

// Global conversion optimization state
class ConversionOptimizer {
  private activeTests: Map<string, ABTest> = new Map();
  private activeFunnels: Map<string, ConversionFunnel> = new Map();
  private currentSession: ConversionSession | null = null;
  private isInitialized = false;

  constructor() {
    this.initializeSession();
  }

  // Initialize session tracking
  private initializeSession() {
    if (typeof window === 'undefined') return;
    
    const sessionId = this.generateSessionId();
    const deviceType = this.detectDeviceType();
    
    this.currentSession = {
      sessionId,
      startTime: Date.now(),
      deviceType,
      referrer: document.referrer,
      testAssignments: [],
      funnelProgress: [],
      conversions: [],
      pageViews: 0,
      timeOnSite: 0,
      bounced: true, // Will be set to false on interaction
    };
    
    // Parse UTM parameters
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('utm_source')) {
      this.currentSession!.utmSource = urlParams.get('utm_source')!;
    }
    if (urlParams.get('utm_medium')) {
      this.currentSession!.utmMedium = urlParams.get('utm_medium')!;
    }
    if (urlParams.get('utm_campaign')) {
      this.currentSession!.utmCampaign = urlParams.get('utm_campaign')!;
    }
    
    this.isInitialized = true;
    console.log('[Conversion] Session initialized:', sessionId);
  }

  // A/B Testing Methods
  async assignToTest(testId: string): Promise<string | null> {
    if (!this.isInitialized || !this.currentSession) return null;
    
    const test = this.activeTests.get(testId);
    if (!test || test.status !== 'active') return null;
    
    // Check if user is already assigned
    const existingAssignment = this.currentSession.testAssignments.find(a => a.testId === testId);
    if (existingAssignment) {
      return existingAssignment.variantId;
    }
    
    // Check targeting criteria
    if (!this.meetsTargetingCriteria(test.targeting)) {
      return null;
    }
    
    // Determine variant assignment
    const variantId = this.selectVariant(test.variants);
    if (!variantId) return null;
    
    // Record assignment
    this.currentSession.testAssignments.push({
      testId,
      variantId,
      assignedAt: Date.now(),
    });
    
    // Apply variant changes
    this.applyVariantChanges(test.variants.find(v => v.id === variantId)?.changes || []);
    
    // Track assignment event
    this.trackEvent('ab_test_assigned', {
      testId,
      variantId,
      testName: test.name,
    });
    
    console.log(`[Conversion] Assigned to A/B test: ${test.name} -> ${variantId}`);
    return variantId;
  }

  private meetsTargetingCriteria(targeting: ABTestTargeting): boolean {
    if (!this.currentSession) return false;
    
    // Device targeting
    if (!targeting.devices.includes(this.currentSession.deviceType)) {
      return false;
    }
    
    // Page targeting
    const currentPath = window.location.pathname;
    const pagesMatch = targeting.pages.some(page => 
      page === '*' || currentPath === page || currentPath.includes(page)
    );
    
    if (!pagesMatch) {
      // Check URL patterns if pages don't match
      if (targeting.urlPatterns) {
        const patternsMatch = targeting.urlPatterns.some(pattern => {
          const regex = new RegExp(pattern.replace(/\*/g, '.*'));
          return regex.test(currentPath);
        });
        if (!patternsMatch) return false;
      } else {
        return false;
      }
    }
    
    // Additional targeting criteria can be added here
    return true;
  }

  private selectVariant(variants: ABVariant[]): string | null {
    const totalWeight = variants.reduce((sum, v) => sum + v.trafficWeight, 0);
    if (totalWeight === 0) return null;
    
    const random = Math.random() * totalWeight;
    let currentWeight = 0;
    
    for (const variant of variants) {
      currentWeight += variant.trafficWeight;
      if (random <= currentWeight) {
        return variant.id;
      }
    }
    
    return variants[0]?.id || null;
  }

  private applyVariantChanges(changes: VariantChange[]) {
    changes.forEach(change => {
      try {
        switch (change.type) {
          case 'text':
            if (change.selector) {
              const elements = document.querySelectorAll(change.selector);
              elements.forEach(el => {
                el.textContent = String(change.value);
              });
            }
            break;
          
          case 'color':
            if (change.selector && change.property) {
              const elements = document.querySelectorAll(change.selector);
              elements.forEach(el => {
                (el as HTMLElement).style.setProperty(change.property!, String(change.value));
              });
            }
            break;
          
          case 'layout':
            if (change.selector) {
              const elements = document.querySelectorAll(change.selector);
              elements.forEach(el => {
                if (change.value) {
                  el.classList.add(String(change.value));
                }
              });
            }
            break;
        }
      } catch (error) {
        console.warn('[Conversion] Failed to apply variant change:', change, error);
      }
    });
  }

  // Conversion tracking methods
  trackConversion(goalId: string, value?: number, metadata?: Record<string, any>) {
    if (!this.currentSession) return;
    
    this.currentSession.conversions.push({
      goalId,
      achievedAt: Date.now(),
      value,
      metadata,
    });
    
    // Track for all active A/B tests
    this.currentSession.testAssignments.forEach(assignment => {
      const test = this.activeTests.get(assignment.testId);
      if (test) {
        const variant = test.variants.find(v => v.id === assignment.variantId);
        if (variant) {
          variant.conversions++;
          variant.conversionRate = variant.conversions / variant.visitors;
        }
      }
    });
    
    this.trackEvent('conversion', {
      goalId,
      value,
      metadata,
    });
    
    console.log(`[Conversion] Goal achieved: ${goalId}`, { value, metadata });
  }

  // Funnel tracking
  trackFunnelStep(funnelId: string, stepId: string, metadata?: Record<string, any>) {
    if (!this.currentSession) return;
    
    let funnelProgress = this.currentSession.funnelProgress.find(f => f.funnelId === funnelId);
    
    if (!funnelProgress) {
      funnelProgress = {
        funnelId,
        currentStep: 0,
        completedSteps: [],
        startedAt: Date.now(),
        lastActivity: Date.now(),
      };
      this.currentSession.funnelProgress.push(funnelProgress);
    }
    
    const funnel = this.activeFunnels.get(funnelId);
    if (!funnel) return;
    
    const step = funnel.steps.find(s => s.id === stepId);
    if (!step) return;
    
    if (!funnelProgress.completedSteps.includes(step.order)) {
      funnelProgress.completedSteps.push(step.order);
      funnelProgress.currentStep = Math.max(funnelProgress.currentStep, step.order);
      funnelProgress.lastActivity = Date.now();
    }
    
    this.trackEvent('funnel_step', {
      funnelId,
      stepId,
      stepOrder: step.order,
      metadata,
    });
    
    console.log(`[Conversion] Funnel step: ${funnel.name} -> ${step.name}`);
  }

  // Event tracking
  private trackEvent(eventName: string, data: Record<string, any>) {
    const eventData = {
      event: eventName,
      timestamp: Date.now(),
      sessionId: this.currentSession?.sessionId,
      deviceType: this.currentSession?.deviceType,
      url: window.location.href,
      ...data,
    };
    
    // Send to analytics
    if (typeof gtag !== 'undefined') {
      gtag('event', eventName, {
        event_category: 'Conversion',
        custom_parameters: eventData,
      });
    }
    
    if (typeof window !== 'undefined' && (window as any).mixpanel) {
      (window as any).mixpanel.track(eventName, eventData);
    }
    
    // Send to analytics endpoint with auth headers (cross-origin safe)
    import('./api-client').then(({ getAnalyticsHeaders, getApiBaseUrl }) => {
      const baseUrl = getApiBaseUrl();
      if (baseUrl) {
        fetch(`${baseUrl}/api/v1/analytics/conversion`, {
          method: 'POST',
          headers: getAnalyticsHeaders(),
          body: JSON.stringify(eventData),
        }).catch(error => {
          console.warn('[Conversion] Failed to send event:', error);
        });
      }
    }).catch(() => {
      // API client not initialized yet — skip silently
    });
  }

  // Utility methods
  private generateSessionId(): string {
    return `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private detectDeviceType(): 'mobile' | 'tablet' | 'desktop' {
    const userAgent = navigator.userAgent;
    
    if (/tablet|ipad|playbook|silk/i.test(userAgent)) {
      return 'tablet';
    }
    
    if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(userAgent)) {
      return 'mobile';
    }
    
    return 'desktop';
  }

  // Public API methods
  getSession(): ConversionSession | null {
    return this.currentSession;
  }

  loadABTest(test: ABTest) {
    this.activeTests.set(test.id, test);
    console.log(`[Conversion] A/B test loaded: ${test.name}`);
  }

  loadFunnel(funnel: ConversionFunnel) {
    this.activeFunnels.set(funnel.id, funnel);
    console.log(`[Conversion] Funnel loaded: ${funnel.name}`);
  }
}

// Global instance
export const conversionOptimizer = new ConversionOptimizer();

// React hooks for A/B testing
export function useABTest(testId: string): string | null {
  const [variantId, setVariantId] = React.useState<string | null>(null);
  
  React.useEffect(() => {
    conversionOptimizer.assignToTest(testId).then(setVariantId);
  }, [testId]);
  
  return variantId;
}

export function useConversionTracking() {
  const trackConversion = React.useCallback((goalId: string, value?: number, metadata?: Record<string, any>) => {
    conversionOptimizer.trackConversion(goalId, value, metadata);
  }, []);
  
  const trackFunnelStep = React.useCallback((funnelId: string, stepId: string, metadata?: Record<string, any>) => {
    conversionOptimizer.trackFunnelStep(funnelId, stepId, metadata);
  }, []);
  
  return { trackConversion, trackFunnelStep };
}

// Import React for hooks
import React from 'react';