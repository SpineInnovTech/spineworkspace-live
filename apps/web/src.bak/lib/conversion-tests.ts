/**
 * Pre-configured A/B Tests for Conversion Optimization
 * 
 * Production-ready A/B tests for key conversion flows
 * Following Hard Rule #3: Conversion obsession
 */

import { ABTest, ConversionFunnel } from './conversion-optimizer';

// Onboarding Conversion Test: 2-step vs Alternative flows
export const onboardingConversionTest: ABTest = {
  id: 'onboarding_flow_optimization',
  name: 'Onboarding Flow Optimization',
  description: 'Test different onboarding flows to maximize completion rate',
  status: 'active',
  startDate: '2026-03-10T00:00:00Z',
  trafficAllocation: 0.5, // 50% of users
  
  variants: [
    {
      id: 'control_2step',
      name: 'Control: 2-Step Flow',
      description: 'Current streamlined 2-step onboarding',
      trafficWeight: 50,
      conversions: 0,
      visitors: 0,
      conversionRate: 0,
      changes: [
        {
          type: 'feature',
          selector: '[data-test="onboarding-flow"]',
          property: 'flow-type',
          value: 'streamlined',
          description: 'Use current 2-step streamlined flow',
        }
      ],
    },
    {
      id: 'variant_1step',
      name: 'Variant A: 1-Step Flow',
      description: 'Ultra-minimal 1-step onboarding (name + domain only)',
      trafficWeight: 25,
      conversions: 0,
      visitors: 0,
      conversionRate: 0,
      changes: [
        {
          type: 'feature',
          selector: '[data-test="onboarding-flow"]',
          property: 'flow-type', 
          value: 'minimal',
          description: 'Show only essential fields on one screen',
        },
        {
          type: 'text',
          selector: '[data-test="onboarding-title"]',
          property: 'textContent',
          value: 'Get Started in 30 Seconds',
          description: 'Emphasize speed for ultra-minimal flow',
        }
      ],
    },
    {
      id: 'variant_3step',
      name: 'Variant B: 3-Step Progressive',
      description: 'Progressive 3-step flow with value demonstration',
      trafficWeight: 25,
      conversions: 0,
      visitors: 0,
      conversionRate: 0,
      changes: [
        {
          type: 'feature',
          selector: '[data-test="onboarding-flow"]',
          property: 'flow-type',
          value: 'progressive',
          description: 'Show value at each step with preview',
        },
        {
          type: 'text',
          selector: '[data-test="onboarding-subtitle"]',
          property: 'textContent',
          value: 'See your AI-powered workspace in action',
          description: 'Emphasize value demonstration',
        }
      ],
    }
  ],
  
  targeting: {
    devices: ['mobile', 'tablet', 'desktop'],
    pages: ['/app'],
    urlPatterns: ['/app\\?signup=.*'],
    excludeBots: true,
    newUsersOnly: true,
  },
  
  primaryGoal: {
    id: 'onboarding_completion',
    name: 'Onboarding Completion',
    type: 'custom',
    customEvent: 'onboarding_completed',
    hasValue: false,
    isPrimary: true,
    weight: 1.0,
  },
  
  secondaryGoals: [
    {
      id: 'first_workspace_action',
      name: 'First Workspace Action',
      type: 'custom',
      customEvent: 'workspace_action',
      hasValue: false,
      isPrimary: false,
      weight: 0.5,
    },
    {
      id: 'time_to_value',
      name: 'Time to First Value',
      type: 'custom',
      customEvent: 'first_value_achieved',
      hasValue: true,
      valueProperty: 'duration',
      isPrimary: false,
      weight: 0.3,
    }
  ],
};

// CTA Optimization Test: Different call-to-action variations
export const ctaOptimizationTest: ABTest = {
  id: 'hero_cta_optimization',
  name: 'Hero CTA Optimization',
  description: 'Test different CTA texts and styles for maximum clicks',
  status: 'active',
  startDate: '2026-03-10T00:00:00Z',
  trafficAllocation: 0.8, // 80% of users
  
  variants: [
    {
      id: 'control_try_free',
      name: 'Control: Try IntegrateWise Free',
      description: 'Current CTA text',
      trafficWeight: 40,
      conversions: 0,
      visitors: 0,
      conversionRate: 0,
      changes: [],
    },
    {
      id: 'variant_start_free',
      name: 'Variant A: Start Free Trial',
      description: 'Emphasize trial nature',
      trafficWeight: 30,
      conversions: 0,
      visitors: 0,
      conversionRate: 0,
      changes: [
        {
          type: 'text',
          selector: '[data-test="hero-cta-primary"]',
          property: 'textContent',
          value: 'Start Free Trial',
          description: 'Change CTA to emphasize trial',
        }
      ],
    },
    {
      id: 'variant_get_started',
      name: 'Variant B: Get Started Now',
      description: 'Action-oriented CTA',
      trafficWeight: 30,
      conversions: 0,
      visitors: 0,
      conversionRate: 0,
      changes: [
        {
          type: 'text',
          selector: '[data-test="hero-cta-primary"]',
          property: 'textContent',
          value: 'Get Started Now',
          description: 'Action-oriented CTA text',
        },
        {
          type: 'color',
          selector: '[data-test="hero-cta-primary"]',
          property: 'background',
          value: 'linear-gradient(135deg, #059669 0%, #0EA5E9 100%)',
          description: 'More vibrant gradient for urgency',
        }
      ],
    }
  ],
  
  targeting: {
    devices: ['mobile', 'tablet', 'desktop'],
    pages: ['/'],
    excludeBots: true,
  },
  
  primaryGoal: {
    id: 'hero_cta_click',
    name: 'Hero CTA Click',
    type: 'click',
    selector: '[data-test="hero-cta-primary"]',
    hasValue: false,
    isPrimary: true,
    weight: 1.0,
  },
  
  secondaryGoals: [
    {
      id: 'signup_started',
      name: 'Signup Started',
      type: 'pageview',
      url: '/app?signup=1',
      hasValue: false,
      isPrimary: false,
      weight: 0.8,
    },
    {
      id: 'signup_completed',
      name: 'Signup Completed',
      type: 'custom',
      customEvent: 'user_signed_up',
      hasValue: false,
      isPrimary: false,
      weight: 1.2,
    }
  ],
};

// Mobile Pricing Page Optimization
export const mobilePricingTest: ABTest = {
  id: 'mobile_pricing_optimization',
  name: 'Mobile Pricing Page Optimization', 
  description: 'Test pricing page layout and copy for mobile conversions',
  status: 'active',
  startDate: '2026-03-10T00:00:00Z',
  trafficAllocation: 0.6, // 60% of mobile users
  
  variants: [
    {
      id: 'control_standard',
      name: 'Control: Standard Layout',
      description: 'Current pricing page layout',
      trafficWeight: 50,
      conversions: 0,
      visitors: 0,
      conversionRate: 0,
      changes: [],
    },
    {
      id: 'variant_focused',
      name: 'Variant A: Single Plan Focus',
      description: 'Highlight recommended plan prominently',
      trafficWeight: 50,
      conversions: 0,
      visitors: 0,
      conversionRate: 0,
      changes: [
        {
          type: 'layout',
          selector: '[data-test="pricing-plans"]',
          property: 'className',
          value: 'focused-plan-layout',
          description: 'Apply focused single-plan layout',
        },
        {
          type: 'text',
          selector: '[data-test="recommended-plan-badge"]',
          property: 'textContent',
          value: 'Most Popular',
          description: 'Stronger social proof badge',
        }
      ],
    }
  ],
  
  targeting: {
    devices: ['mobile'], // Mobile only test
    pages: ['/pricing'],
    excludeBots: true,
  },
  
  primaryGoal: {
    id: 'pricing_plan_selected',
    name: 'Pricing Plan Selected',
    type: 'click',
    selector: '[data-test="plan-cta"]',
    hasValue: true,
    valueProperty: 'data-plan-price',
    isPrimary: true,
    weight: 1.0,
  },
  
  secondaryGoals: [
    {
      id: 'pricing_scroll_depth',
      name: 'Pricing Scroll Engagement',
      type: 'custom',
      customEvent: 'scroll_depth_75',
      hasValue: false,
      isPrimary: false,
      weight: 0.3,
    }
  ],
};

// Main Conversion Funnel: Landing → Signup → Onboarding → First Value
export const mainConversionFunnel: ConversionFunnel = {
  id: 'main_conversion_funnel',
  name: 'Main Conversion Funnel',
  
  steps: [
    {
      id: 'landing_page_view',
      name: 'Landing Page View',
      description: 'User views landing page',
      order: 1,
      type: 'pageview',
      identifier: '/',
    },
    {
      id: 'hero_cta_click',
      name: 'Hero CTA Click',
      description: 'User clicks primary CTA',
      order: 2,
      type: 'element_click',
      identifier: '[data-test="hero-cta-primary"]',
    },
    {
      id: 'signup_started',
      name: 'Signup Started',
      description: 'User reaches signup page',
      order: 3,
      type: 'pageview',
      identifier: '/app?signup=1',
    },
    {
      id: 'signup_completed',
      name: 'Signup Completed',
      description: 'User completes registration',
      order: 4,
      type: 'event',
      identifier: 'user_signed_up',
    },
    {
      id: 'onboarding_started',
      name: 'Onboarding Started',
      description: 'User begins onboarding flow',
      order: 5,
      type: 'event',
      identifier: 'onboarding_started',
    },
    {
      id: 'onboarding_completed',
      name: 'Onboarding Completed',
      description: 'User completes onboarding',
      order: 6,
      type: 'event',
      identifier: 'onboarding_completed',
    },
    {
      id: 'first_workspace_action',
      name: 'First Workspace Action',
      description: 'User takes first action in workspace',
      order: 7,
      type: 'event',
      identifier: 'workspace_action',
    },
    {
      id: 'first_value_achieved',
      name: 'First Value Achieved',
      description: 'User achieves first meaningful value',
      order: 8,
      type: 'event',
      identifier: 'first_value_achieved',
    }
  ],
  
  totalEntries: 0,
  totalCompletions: 0,
  overallConversionRate: 0,
  stepAnalysis: [],
  
  biggestDropOff: {
    fromStep: 2,
    toStep: 3,
    dropOffRate: 0.65, // 65% drop-off from CTA click to signup page
    users: 0,
  },
};

// Mobile-specific funnel for mobile optimization
export const mobileConversionFunnel: ConversionFunnel = {
  id: 'mobile_conversion_funnel',
  name: 'Mobile Conversion Funnel',
  
  steps: [
    {
      id: 'mobile_landing_view',
      name: 'Mobile Landing View',
      description: 'User views landing on mobile',
      order: 1,
      type: 'pageview',
      identifier: '/',
      conditions: [
        { property: 'device_type', operator: 'equals', value: 'mobile' }
      ],
    },
    {
      id: 'mobile_scroll_engagement',
      name: 'Mobile Scroll Engagement',
      description: 'User scrolls past hero on mobile',
      order: 2,
      type: 'event',
      identifier: 'scroll_depth_25',
    },
    {
      id: 'mobile_cta_interaction',
      name: 'Mobile CTA Interaction',
      description: 'User interacts with CTA on mobile',
      order: 3,
      type: 'element_click',
      identifier: '[data-test="hero-cta-primary"]',
    },
    {
      id: 'mobile_signup_flow',
      name: 'Mobile Signup Flow',
      description: 'User enters mobile-optimized signup',
      order: 4,
      type: 'pageview',
      identifier: '/app',
    },
    {
      id: 'mobile_onboarding_complete',
      name: 'Mobile Onboarding Complete',
      description: 'User completes mobile onboarding',
      order: 5,
      type: 'event',
      identifier: 'onboarding_completed',
    }
  ],
  
  totalEntries: 0,
  totalCompletions: 0,
  overallConversionRate: 0,
  stepAnalysis: [],
  
  biggestDropOff: {
    fromStep: 2,
    toStep: 3,
    dropOffRate: 0.72, // Mobile has higher drop-off due to touch friction
    users: 0,
  },
};

// Workspace Engagement Funnel: Post-onboarding activation
export const workspaceEngagementFunnel: ConversionFunnel = {
  id: 'workspace_engagement_funnel',
  name: 'Workspace Engagement Funnel',
  
  steps: [
    {
      id: 'workspace_first_load',
      name: 'Workspace First Load',
      description: 'User loads workspace for first time',
      order: 1,
      type: 'pageview',
      identifier: '/app/work/dashboard',
    },
    {
      id: 'navigation_exploration',
      name: 'Navigation Exploration',
      description: 'User explores workspace navigation',
      order: 2,
      type: 'event',
      identifier: 'nav_item_clicked',
    },
    {
      id: 'data_connection',
      name: 'Data Connection',
      description: 'User views or uses data connectors',
      order: 3,
      type: 'pageview',
      identifier: '/app/work/connectors',
    },
    {
      id: 'first_work_action',
      name: 'First Work Action',
      description: 'User takes first meaningful work action',
      order: 4,
      type: 'event',
      identifier: 'work_action_performed',
    },
    {
      id: 'feature_discovery',
      name: 'Feature Discovery',
      description: 'User discovers key platform features',
      order: 5,
      type: 'event',
      identifier: 'feature_discovered',
    }
  ],
  
  totalEntries: 0,
  totalCompletions: 0,
  overallConversionRate: 0,
  stepAnalysis: [],
  
  biggestDropOff: {
    fromStep: 3,
    toStep: 4,
    dropOffRate: 0.45, // 45% don't take first work action
    users: 0,
  },
};

// Export all tests and funnels
export const allABTests = [
  onboardingConversionTest,
  ctaOptimizationTest,
  mobilePricingTest,
];

export const allConversionFunnels = [
  mainConversionFunnel,
  mobileConversionFunnel,
  workspaceEngagementFunnel,
];