/**
 * Mobile-Optimized Conversion Dashboard (P1 Conversion Optimization)
 * 
 * A/B testing results and conversion funnel analysis
 * Following Hard Rule #3: Conversion obsession (systematic optimization)
 */

import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  TrendingUp,
  TrendingDown,
  Target,
  Users,
  MousePointer,
  Eye,
  CheckCircle,
  AlertTriangle,
  BarChart3,
  Zap,
  Award,
  Activity,
  Percent,
  Clock,
  RefreshCw,
  Filter,
  ChevronRight,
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
import type { ABTest, ConversionFunnel, ABTestResults } from "@/lib/conversion-optimizer";

// Mock A/B test results - in production from API
const mockABTestResults: Array<ABTest & { results: ABTestResults }> = [
  {
    id: 'onboarding_flow_optimization',
    name: 'Onboarding Flow Optimization',
    description: 'Testing different onboarding flows',
    status: 'active',
    startDate: '2026-03-01T00:00:00Z',
    trafficAllocation: 0.5,
    variants: [
      {
        id: 'control_2step',
        name: '2-Step Flow',
        description: 'Current streamlined flow',
        trafficWeight: 50,
        conversions: 347,
        visitors: 1240,
        conversionRate: 0.280,
        changes: [],
      },
      {
        id: 'variant_1step',
        name: '1-Step Flow',
        description: 'Ultra-minimal flow',
        trafficWeight: 25,
        conversions: 198,
        visitors: 620,
        conversionRate: 0.319,
        changes: [],
        isWinner: true,
        confidenceLevel: 87,
      },
      {
        id: 'variant_3step',
        name: '3-Step Progressive',
        description: 'Progressive with value demo',
        trafficWeight: 25,
        conversions: 156,
        visitors: 618,
        conversionRate: 0.252,
        changes: [],
      }
    ],
    targeting: {
      devices: ['mobile', 'tablet', 'desktop'],
      pages: ['/app'],
      excludeBots: true,
    },
    primaryGoal: {
      id: 'onboarding_completion',
      name: 'Onboarding Completion',
      type: 'custom',
      hasValue: false,
      isPrimary: true,
      weight: 1.0,
    },
    secondaryGoals: [],
    results: {
      startDate: '2026-03-01T00:00:00Z',
      endDate: '2026-03-10T00:00:00Z',
      totalVisitors: 2478,
      totalConversions: 701,
      variantResults: [
        {
          variantId: 'control_2step',
          visitors: 1240,
          conversions: 347,
          conversionRate: 0.280,
          confidenceLevel: 95,
          isStatisticallySignificant: true,
        },
        {
          variantId: 'variant_1step',
          visitors: 620,
          conversions: 198,
          conversionRate: 0.319,
          confidenceLevel: 87,
          isStatisticallySignificant: true,
        },
        {
          variantId: 'variant_3step',
          visitors: 618,
          conversions: 156,
          conversionRate: 0.252,
          confidenceLevel: 73,
          isStatisticallySignificant: false,
        }
      ],
      winnerVariantId: 'variant_1step',
      winnerLift: 13.9,
      winnerConfidence: 87,
      recommendation: 'declare_winner',
      recommendationReason: 'Variant A shows significant improvement with acceptable confidence',
    }
  },
  {
    id: 'hero_cta_optimization',
    name: 'Hero CTA Optimization',
    description: 'Testing CTA text variations',
    status: 'active',
    startDate: '2026-03-05T00:00:00Z',
    trafficAllocation: 0.8,
    variants: [
      {
        id: 'control_try_free',
        name: 'Try IntegrateWise Free',
        description: 'Current CTA text',
        trafficWeight: 40,
        conversions: 892,
        visitors: 3240,
        conversionRate: 0.275,
        changes: [],
      },
      {
        id: 'variant_start_free',
        name: 'Start Free Trial',
        description: 'Trial-focused CTA',
        trafficWeight: 30,
        conversions: 734,
        visitors: 2430,
        conversionRate: 0.302,
        changes: [],
        isWinner: true,
        confidenceLevel: 92,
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
      hasValue: false,
      isPrimary: true,
      weight: 1.0,
    },
    secondaryGoals: [],
    results: {
      startDate: '2026-03-05T00:00:00Z',
      endDate: '2026-03-10T00:00:00Z',
      totalVisitors: 5670,
      totalConversions: 1626,
      variantResults: [
        {
          variantId: 'control_try_free',
          visitors: 3240,
          conversions: 892,
          conversionRate: 0.275,
          confidenceLevel: 95,
          isStatisticallySignificant: true,
        },
        {
          variantId: 'variant_start_free',
          visitors: 2430,
          conversions: 734,
          conversionRate: 0.302,
          confidenceLevel: 92,
          isStatisticallySignificant: true,
        }
      ],
      winnerVariantId: 'variant_start_free',
      winnerLift: 9.8,
      winnerConfidence: 92,
      recommendation: 'declare_winner',
      recommendationReason: 'Strong statistical significance with meaningful lift',
    }
  }
];

const mockFunnelData = {
  overallConversionRate: 0.087, // 8.7% overall funnel conversion
  stepConversions: [
    { step: 'Landing Page View', visitors: 12847, conversions: 12847, rate: 1.0 },
    { step: 'Hero CTA Click', visitors: 12847, conversions: 3892, rate: 0.303 },
    { step: 'Signup Started', visitors: 3892, conversions: 2341, rate: 0.601 },
    { step: 'Signup Completed', visitors: 2341, conversions: 1789, rate: 0.764 },
    { step: 'Onboarding Started', visitors: 1789, conversions: 1623, rate: 0.907 },
    { step: 'Onboarding Completed', visitors: 1623, conversions: 1247, rate: 0.768 },
    { step: 'First Value Achieved', visitors: 1247, conversions: 1121, rate: 0.899 },
  ],
  biggestDropOff: {
    fromStep: 'Landing Page View',
    toStep: 'Hero CTA Click', 
    dropRate: 0.697,
    lostUsers: 8955,
  }
};

export function ConversionDashboardMobile() {
  const isMobile = useIsMobile();
  const [activeTab, setActiveTab] = useState('overview');
  const [abTests, setAbTests] = useState<Array<ABTest & { results: ABTestResults }>>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    loadConversionData();
  }, []);

  const loadConversionData = async () => {
    setLoading(true);

    try {
      const { apiFetch } = await import('@/lib/api-client');
      const data = await apiFetch<{ tests: any[] }>('/api/v1/analytics/tests', {}, 'ABTests');
      if (data?.tests?.length > 0) {
        setAbTests(data.tests.map((t: any) => ({
          id: t.test_id,
          name: t.test_id,
          description: '',
          status: 'active' as const,
          startDate: new Date().toISOString(),
          trafficAllocation: 1,
          variants: (t.variants || []).map((v: any) => ({
            id: v.variant_id,
            name: v.variant_id,
            description: '',
            trafficWeight: 50,
            conversions: v.conversions || 0,
            visitors: v.visitors || 0,
            conversionRate: v.conversion_rate || 0,
            changes: [],
            isWinner: t.significance?.winner === v.variant_id,
            confidenceLevel: t.significance?.confidence,
          })),
          targeting: { segments: [], conditions: [] },
          primaryGoal: { id: 'conversion', name: 'Conversion', type: 'event', target: 'conversion' },
          secondaryGoals: [],
          results: {
            sampleSize: (t.variants || []).reduce((s: number, v: any) => s + (v.visitors || 0), 0),
            confidence: t.significance?.confidence || 0,
            winner: t.significance?.winner || null,
            improvement: 0,
            startDate: new Date().toISOString(),
          },
        })));
      } else {
        setAbTests(mockABTestResults);
      }
    } catch {
      setAbTests(mockABTestResults);
    }

    setLoading(false);
    setStatusMessage('Conversion data loaded');
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setStatusMessage('Refreshing conversion data...');
    await loadConversionData();
    setRefreshing(false);
    setStatusMessage('Conversion data refreshed');
  };

  const formatPercentage = (value: number, decimals = 1) => {
    return `${(value * 100).toFixed(decimals)}%`;
  };

  const getVariantStatusColor = (isWinner?: boolean, isStatSig?: boolean) => {
    if (isWinner) return 'text-emerald-400';
    if (isStatSig) return 'text-blue-400';
    return 'text-slate-400';
  };

  const getVariantStatusIcon = (isWinner?: boolean, isStatSig?: boolean) => {
    if (isWinner) return <Award className="w-4 h-4" />;
    if (isStatSig) return <CheckCircle className="w-4 h-4" />;
    return <Activity className="w-4 h-4" />;
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'tests', label: 'A/B Tests', icon: <Target className="w-4 h-4" /> },
    { id: 'funnels', label: 'Funnels', icon: <TrendingDown className="w-4 h-4" /> },
  ];

  if (loading) {
    return (
      <div className={`${isMobile ? 'p-4' : 'p-6'} h-full flex items-center justify-center`}>
        <AccessibleLoading label="Loading conversion dashboard" size="lg" />
      </div>
    );
  }

  // Calculate overall metrics
  const totalTests = abTests.length;
  const activeTests = abTests.filter(t => t.status === 'active').length;
  const winningTests = abTests.filter(t => t.results?.winnerVariantId).length;
  const averageLift = abTests
    .filter(t => t.results?.winnerLift)
    .reduce((sum, t) => sum + (t.results?.winnerLift || 0), 0) / winningTests || 0;

  return (
    <div className={`${isMobile ? 'p-4 space-y-4' : 'p-6 space-y-6'} h-full overflow-y-auto`}>
      {/* Status Announcer */}
      {statusMessage && <StatusAnnouncer message={statusMessage} />}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <AccessibleHeading level={1} className="text-2xl font-bold text-white">
            Conversion Lab
          </AccessibleHeading>
          <p className="text-slate-400 text-sm mt-1">
            A/B testing & funnel optimization
          </p>
        </div>

        <MobileButton
          onClick={handleRefresh}
          disabled={refreshing}
          loading={refreshing}
          variant="primary"
          size="md"
          icon={<RefreshCw className="w-4 h-4" />}
          aria-label="Refresh conversion data"
        >
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </MobileButton>
      </div>

      {/* Overall Stats */}
      <MobileGrid cols={{ mobile: 2, tablet: 4 }} gap={3}>
        <MobileCard padding="md" className="text-center">
          <div className="text-2xl font-bold text-emerald-400">{activeTests}</div>
          <div className="text-xs text-slate-400 mt-1">Active Tests</div>
        </MobileCard>
        
        <MobileCard padding="md" className="text-center">
          <div className="text-2xl font-bold text-blue-400">{winningTests}</div>
          <div className="text-xs text-slate-400 mt-1">Winners Found</div>
        </MobileCard>
        
        {!isMobile && (
          <>
            <MobileCard padding="md" className="text-center">
              <div className="text-2xl font-bold text-purple-400">+{averageLift.toFixed(1)}%</div>
              <div className="text-xs text-slate-400 mt-1">Avg Lift</div>
            </MobileCard>
            
            <MobileCard padding="md" className="text-center">
              <div className="text-2xl font-bold text-orange-400">{formatPercentage(mockFunnelData.overallConversionRate)}</div>
              <div className="text-xs text-slate-400 mt-1">Funnel Rate</div>
            </MobileCard>
          </>
        )}
      </MobileGrid>

      {/* Tabs */}
      <MobileTabs
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        variant="pills"
      />

      {/* Tab Content */}
      <div role="tabpanel" id={`tabpanel-${activeTab}`}>
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* Quick Wins */}
            <MobileCard padding="md">
              <AccessibleHeading level={2} className="text-lg font-semibold text-white mb-4">
                Quick Wins
              </AccessibleHeading>
              
              <div className="space-y-3">
                {abTests
                  .filter(test => test.results?.recommendation === 'declare_winner')
                  .slice(0, 3)
                  .map((test) => (
                    <MobileListItem
                      key={test.id}
                      leftIcon={<Award className="w-5 h-5 text-emerald-400" />}
                      rightIcon={
                        <div className="flex items-center gap-1 text-emerald-400">
                          <TrendingUp className="w-4 h-4" />
                          <span className="text-sm font-bold">+{test.results?.winnerLift.toFixed(1)}%</span>
                        </div>
                      }
                    >
                      {test.name}
                      <span className="text-xs text-slate-500 block">
                        Winner with {test.results?.winnerConfidence}% confidence
                      </span>
                    </MobileListItem>
                  ))
                }
                
                {abTests.filter(test => test.results?.recommendation === 'declare_winner').length === 0 && (
                  <div className="text-center py-6 text-slate-400">
                    <Target className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No winning tests yet</p>
                    <p className="text-xs mt-1">Keep testing to find improvements</p>
                  </div>
                )}
              </div>
            </MobileCard>

            {/* Funnel Overview */}
            <MobileCard padding="md">
              <AccessibleHeading level={2} className="text-lg font-semibold text-white mb-4">
                Conversion Funnel
              </AccessibleHeading>
              
              <div className="space-y-2">
                {mockFunnelData.stepConversions.slice(0, isMobile ? 4 : 7).map((step, index) => (
                  <div key={step.step} className="flex items-center justify-between p-2 bg-slate-800/30 rounded-lg">
                    <div className="flex-1">
                      <div className="text-sm font-medium text-white">{step.step}</div>
                      <div className="text-xs text-slate-400">{step.visitors.toLocaleString()} visitors</div>
                    </div>
                    
                    <div className="text-right">
                      <div className={`text-sm font-bold ${
                        step.rate >= 0.8 ? 'text-emerald-400' :
                        step.rate >= 0.5 ? 'text-yellow-400' : 'text-red-400'
                      }`}>
                        {formatPercentage(step.rate)}
                      </div>
                      <div className="text-xs text-slate-500">conversion</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-700">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Overall conversion rate:</span>
                  <span className="text-emerald-400 font-bold">
                    {formatPercentage(mockFunnelData.overallConversionRate)}
                  </span>
                </div>
              </div>
            </MobileCard>
          </div>
        )}

        {activeTab === 'tests' && (
          <div className="space-y-4">
            {abTests.map((test) => (
              <MobileCard key={test.id} padding="md">
                <div className="space-y-4">
                  {/* Test Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-white">{test.name}</h3>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          test.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' :
                          'bg-slate-500/20 text-slate-400'
                        }`}>
                          {test.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{test.description}</p>
                    </div>
                    
                    {test.results?.recommendation === 'declare_winner' && (
                      <div className="text-emerald-400">
                        <Award className="w-5 h-5" />
                      </div>
                    )}
                  </div>

                  {/* Test Results */}
                  {test.results && (
                    <div className="space-y-2">
                      <div className="text-xs text-slate-500 mb-2">
                        {test.results.totalVisitors.toLocaleString()} visitors • {test.results.totalConversions.toLocaleString()} conversions
                      </div>
                      
                      {test.variants.map((variant) => {
                        const result = test.results!.variantResults.find(r => r.variantId === variant.id);
                        const isWinner = test.results!.winnerVariantId === variant.id;
                        
                        return (
                          <div key={variant.id} className={`p-3 rounded-lg border ${
                            isWinner ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-slate-700 bg-slate-800/30'
                          }`}>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className={getVariantStatusColor(isWinner, result?.isStatisticallySignificant)}>
                                  {getVariantStatusIcon(isWinner, result?.isStatisticallySignificant)}
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-white">{variant.name}</div>
                                  <div className="text-xs text-slate-500">{variant.description}</div>
                                </div>
                              </div>
                              
                              <div className="text-right">
                                <div className={`text-lg font-bold ${getVariantStatusColor(isWinner, result?.isStatisticallySignificant)}`}>
                                  {formatPercentage(variant.conversersionRate)}
                                </div>
                                <div className="text-xs text-slate-500">
                                  {variant.conversions}/{variant.visitors}
                                </div>
                                {isWinner && test.results?.winnerLift && (
                                  <div className="text-xs text-emerald-400 font-medium">
                                    +{test.results.winnerLift.toFixed(1)}% lift
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </MobileCard>
            ))}
          </div>
        )}

        {activeTab === 'funnels' && (
          <div className="space-y-4">
            <MobileCard padding="md">
              <AccessibleHeading level={2} className="text-lg font-semibold text-white mb-4">
                Main Conversion Funnel
              </AccessibleHeading>
              
              <div className="space-y-3">
                {mockFunnelData.stepConversions.map((step, index) => {
                  const nextStep = mockFunnelData.stepConversions[index + 1];
                  const dropOff = nextStep ? 1 - (nextStep.visitors / step.visitors) : 0;
                  
                  return (
                    <div key={step.step}>
                      <div className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="text-sm font-medium text-slate-300">
                            {index + 1}.
                          </div>
                          <div className="flex-1">
                            <div className="text-sm font-medium text-white">{step.step}</div>
                            <div className="text-xs text-slate-400">
                              {step.visitors.toLocaleString()} visitors • {step.conversions.toLocaleString()} converted
                            </div>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className={`text-sm font-bold ${
                            step.rate >= 0.8 ? 'text-emerald-400' :
                            step.rate >= 0.5 ? 'text-yellow-400' : 'text-red-400'
                          }`}>
                            {formatPercentage(step.rate)}
                          </div>
                        </div>
                      </div>
                      
                      {nextStep && dropOff > 0.3 && (
                        <div className="flex items-center gap-2 py-2 px-4">
                          <TrendingDown className="w-4 h-4 text-red-400" />
                          <span className="text-xs text-red-400">
                            {formatPercentage(dropOff)} drop-off ({(step.visitors - nextStep.visitors).toLocaleString()} users)
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">Overall conversion:</span>
                  <span className="text-sm font-bold text-emerald-400">
                    {formatPercentage(mockFunnelData.overallConversionRate)}
                  </span>
                </div>
                
                <div className="text-xs text-slate-500">
                  Biggest drop-off: {mockFunnelData.biggestDropOff.fromStep} → {mockFunnelData.biggestDropOff.toStep} 
                  ({formatPercentage(mockFunnelData.biggestDropOff.dropRate)} lost)
                </div>
              </div>
            </MobileCard>

            {/* Recommendations */}
            <MobileCard padding="md">
              <AccessibleHeading level={2} className="text-lg font-semibold text-white mb-4">
                Optimization Opportunities
              </AccessibleHeading>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-red-500/10 rounded-lg border border-red-500/20">
                  <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium text-red-300">
                      High Drop-off at Hero CTA
                    </div>
                    <div className="text-xs text-red-400/80 mt-1">
                      69% of visitors don't click the hero CTA - test different messaging
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                  <Zap className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium text-blue-300">
                      Mobile Onboarding Opportunity
                    </div>
                    <div className="text-xs text-blue-400/80 mt-1">
                      1-step flow shows +13.9% improvement - consider implementing
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                  <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium text-emerald-300">
                      Strong Workspace Retention
                    </div>
                    <div className="text-xs text-emerald-400/80 mt-1">
                      89.9% complete first value - focus on driving more users to this stage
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