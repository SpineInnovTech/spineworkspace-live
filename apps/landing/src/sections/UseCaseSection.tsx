import { useRef, useLayoutEffect, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { APP_SIGNUP_URL } from '@/lib/app-urls';
import { Button } from '@/components/ui/button';

gsap.registerPlugin(ScrollTrigger);

interface UseCaseSectionProps {
  className?: string;
}

const UseCaseSection = ({ className = '' }: UseCaseSectionProps) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [activeCase, setActiveCase] = useState('revenue-ops');

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: headerRef.current,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      gsap.fromTo(
        tabsRef.current?.children || [],
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.05,
          duration: 0.45,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: tabsRef.current,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      gsap.fromTo(
        cardRef.current,
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: cardRef.current,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const useCases = [
    {
      id: 'revenue-ops',
      title: 'Revenue Operations',
      subtitle: 'Break down silos between sales, CS, and marketing with one normalized data spine.',
      metrics: [
        { value: '3.2x', label: 'Faster deal cycles' },
        { value: '92%', label: 'Forecast accuracy' },
        { value: '41%', label: 'More pipeline visibility' },
      ],
      bullets: [
        'Unified pipeline across sales, CS, and renewals',
        'AI-powered forecasting with confidence intervals',
        'Cross-functional deal rooms and handoff tracking',
        'Custom revenue dashboards and reporting',
      ],
      recommendation:
        'Account Acme Corp shows 3 risk signals. Recommend escalation to VP-level stakeholder engagement.',
      healthScore: 82,
    },
    {
      id: 'customer-success',
      title: 'Customer Success',
      subtitle: 'Track onboarding, health, and renewal risks in one operator-ready workspace.',
      metrics: [
        { value: '4.7x', label: 'Faster risk detection' },
        { value: '33%', label: 'Lower churn risk' },
        { value: '89%', label: 'Health score accuracy' },
      ],
      bullets: [
        'Unified customer timeline across tickets, calls, and usage',
        'Renewal readiness and expansion opportunity tracking',
        'Health score movements with evidence trails',
        'Playbook suggestions gated by human approval',
      ],
      recommendation:
        'Renewal risk increased for Northridge account. Recommend QBR escalation with executive sponsor.',
      healthScore: 79,
    },
    {
      id: 'sales',
      title: 'Sales',
      subtitle: 'Keep reps focused on high-probability deals with AI-guided next actions.',
      metrics: [
        { value: '3.8x', label: 'Pipeline velocity' },
        { value: '34%', label: 'Win-rate lift' },
        { value: '29%', label: 'Less deal stall time' },
      ],
      bullets: [
        'Deal health scoring across CRM, meetings, and email',
        'Automated stage progression recommendations',
        'Coverage and quota pacing by segment',
        'Evidence-backed next-best-action prompts',
      ],
      recommendation:
        'Opportunity Delta has gone dark for 9 days. Recommend champion reactivation sequence.',
      healthScore: 76,
    },
    {
      id: 'marketing',
      title: 'Marketing',
      subtitle: 'Connect campaign performance to revenue and account outcomes in one view.',
      metrics: [
        { value: '2.8x', label: 'Attribution speed' },
        { value: '17%', label: 'Lower CAC drift' },
        { value: '24%', label: 'Higher MQL quality' },
      ],
      bullets: [
        'Campaign, content, and channel performance in one dashboard',
        'Account-based influence tracking for pipeline',
        'Predictive lead scoring with explainability',
        'Cross-team alignment with sales and CS',
      ],
      recommendation:
        'Campaign Spring Launch is producing high-intent accounts in manufacturing. Increase spend by 12%.',
      healthScore: 84,
    },
    {
      id: 'product',
      title: 'Product',
      subtitle: 'Tie feature adoption to retention and expansion with a shared product-revenue spine.',
      metrics: [
        { value: '4.5x', label: 'Insight velocity' },
        { value: '21%', label: 'Activation lift' },
        { value: '35%', label: 'Faster feedback loops' },
      ],
      bullets: [
        'Feature usage linked to account outcomes',
        'Release impact tracking on health and expansion',
        'Prioritization signals from real customer behavior',
        'Unified roadmap and outcome dashboards',
      ],
      recommendation:
        'Feature Workspace Views correlates with expansion in top-tier accounts. Prioritize adoption nudges.',
      healthScore: 81,
    },
    {
      id: 'bizops',
      title: 'Business Operations',
      subtitle: 'Run operations, workflows, and governance with one composable control center.',
      metrics: [
        { value: '6.0x', label: 'Workflow throughput' },
        { value: '43%', label: 'Less manual overhead' },
        { value: '72%', label: 'Audit readiness' },
      ],
      bullets: [
        'Cross-functional workflow orchestration',
        'Approvals and governance built into daily ops',
        'Live status across teams and tools',
        'Role-adaptive workspaces for each operator',
      ],
      recommendation:
        'Quarter-end approval queue is backlogged. Recommend temporary policy routing to on-call reviewers.',
      healthScore: 86,
    },
    {
      id: 'finance',
      title: 'Finance',
      subtitle: 'Unify revenue, spend, and risk signals with traceable, approved actions.',
      metrics: [
        { value: '2.4x', label: 'Close cycle speed' },
        { value: '97%', label: 'Data confidence' },
        { value: '31%', label: 'Forecast improvement' },
      ],
      bullets: [
        'Connected P&L and operational drivers',
        'Variance analysis with explainable signals',
        'Approval-led execution for sensitive actions',
        'Audit trails for every recommendation',
      ],
      recommendation:
        'Expense anomaly detected in cloud spend cluster. Recommend review and budget rebalance proposal.',
      healthScore: 88,
    },
  ];

  const industryChips = [
    'SaaS & IT',
    'Healthcare',
    'Manufacturing',
    'Finance',
    'Retail',
    'Education',
    'Media & Entertainment',
    'Real Estate',
  ];

  const selected = useCases.find((item) => item.id === activeCase) || useCases[0];

  return (
    <section
      ref={sectionRef}
      id="usecases"
      className={`relative bg-iw-bg py-24 lg:py-32 ${className}`}
    >
      <div className="w-full px-6 lg:px-12">
        {/* Header */}
        <div ref={headerRef} className="text-center mb-16">
          <span className="font-mono text-xs tracking-[0.2em] text-iw-accent uppercase">
            Ready-Made For Your Team
          </span>
          <h2 className="mt-6 font-display font-bold text-display-md text-iw-text">
            One platform.
            <br />
            <span className="text-iw-accent">Every department.</span>
          </h2>
          <p className="mt-4 text-lg text-iw-text-secondary max-w-2xl mx-auto">
            Choose your team and see the exact workspace + AI recommendation pattern for that context.
          </p>
        </div>

        {/* Use Cases */}
        <div className="max-w-6xl mx-auto">
          {/* Case Selector */}
          <div ref={tabsRef} className="flex flex-wrap justify-center gap-2 mb-8">
            {useCases.map((useCase) => (
              <button
                key={useCase.id}
                onClick={() => setActiveCase(useCase.id)}
                className={`px-3 py-2 rounded-full text-xs font-medium transition-all duration-250 border ${
                  activeCase === useCase.id
                    ? 'bg-iw-accent/20 border-iw-accent/40 text-iw-text'
                    : 'bg-white/5 border-white/10 text-iw-text-secondary hover:bg-white/10'
                }`}
              >
                {useCase.title}
              </button>
            ))}
          </div>

          {/* Active Case Display */}
          <div ref={cardRef} className="glass-card rounded-2xl p-6 lg:p-8 border border-white/10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
              <div>
                <h3 className="font-display font-bold text-2xl text-iw-text">{selected.title}</h3>
                <p className="mt-3 text-sm text-iw-text-secondary max-w-xl">{selected.subtitle}</p>

                <div className="mt-6 grid grid-cols-3 gap-3">
                  {selected.metrics.map((metric) => (
                    <div key={metric.label} className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 text-center">
                      <div className="text-2xl font-bold text-iw-accent">{metric.value}</div>
                      <div className="text-[11px] text-iw-text-secondary mt-1">{metric.label}</div>
                    </div>
                  ))}
                </div>

                <ul className="mt-6 space-y-2">
                  {selected.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2 text-sm text-iw-text-secondary">
                      <Check className="w-4 h-4 text-iw-accent mt-0.5 shrink-0" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <a href={APP_SIGNUP_URL} className="inline-block mt-6">
                  <Button className="bg-iw-accent text-iw-bg hover:bg-iw-accent/90">
                    Get started
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </a>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-iw-text">AI Recommendation</span>
                    <span className="text-[10px] uppercase tracking-wide text-amber-400">Pending Review</span>
                  </div>
                  <p className="text-xs text-iw-text-secondary">{selected.recommendation}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <button className="px-2 py-1 rounded bg-emerald-500 text-black text-[10px] font-semibold">Approve</button>
                    <button className="px-2 py-1 rounded bg-white/10 text-iw-text-secondary text-[10px]">Reject</button>
                    <button className="px-2 py-1 rounded bg-white/10 text-iw-text-secondary text-[10px]">View Evidence</button>
                  </div>
                </div>

                <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-iw-text">Health Score Trend</span>
                    <span className="text-xs font-semibold text-iw-accent">{selected.healthScore}/100</span>
                  </div>
                  <div className="grid grid-cols-8 gap-1">
                    {Array.from({ length: 8 }).map((_, index) => (
                      <div
                        key={index}
                        className={`h-6 rounded ${
                          index < 7 ? 'bg-emerald-300/80' : 'bg-emerald-400'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                  <div className="text-xs font-semibold text-iw-text mb-1">Data Spine Connected</div>
                  <div className="text-[11px] text-iw-text-secondary">12 tools synced • Last updated 2m ago</div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 rounded-2xl bg-gradient-to-b from-emerald-900/70 to-emerald-950/70 border border-emerald-800/40 p-8 text-center">
            <h4 className="font-display font-bold text-4xl text-white">Works in any industry</h4>
            <p className="mt-3 text-sm text-emerald-100/70">
              Same modules, same data spine — adapted terminology, entities, and KPIs for your sector.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {industryChips.map((industry) => (
                <span
                  key={industry}
                  className="px-3 py-1.5 rounded-md bg-emerald-950/60 border border-emerald-800/50 text-[11px] text-emerald-100/85"
                >
                  {industry}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default UseCaseSection;
